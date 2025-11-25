package com.wealthwise.documentrag.service;

import com.wealthwise.documentrag.dto.DocumentResponse;
import com.wealthwise.documentrag.dto.ProcessedContent;
import com.wealthwise.documentrag.dto.VectorSearchResult;
import com.wealthwise.documentrag.model.Document;
import com.wealthwise.documentrag.model.DocumentChunk;
import com.wealthwise.documentrag.repository.DocumentChunkRepository;
import com.wealthwise.documentrag.repository.DocumentRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.File;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@Slf4j
@RequiredArgsConstructor
public class DocumentService {

    private final DocumentRepository documentRepository;
    private final DocumentChunkRepository documentChunkRepository;
    private final PdfProcessingService pdfProcessingService;
    private final ExcelProcessingService excelProcessingService;
    private final TextChunkingService textChunkingService;
    private final EmbeddingService embeddingService;
    private final VectorStoreService vectorStoreService;

    @Value("${document.storage.local-path:/tmp/wealthwise/documents}")
    private String storagePath;

    /**
     * Upload and process document
     */
    @Transactional
    public DocumentResponse uploadDocument(MultipartFile file, String userId, String password) throws IOException {
        // Validate file
        if (file.isEmpty()) {
            throw new IllegalArgumentException("File is empty");
        }

        // Create storage directory if not exists
        Path storageDir = Paths.get(storagePath);
        if (!Files.exists(storageDir)) {
            Files.createDirectories(storageDir);
        }

        // Save file locally
        String filename = file.getOriginalFilename();
        String storedFilename = UUID.randomUUID() + "_" + filename;
        Path filePath = storageDir.resolve(storedFilename);
        file.transferTo(filePath.toFile());

        // Create document entity
        Document document = Document.builder()
                .userId(userId)
                .filename(filename)
                .fileType(getFileType(filename))
                .fileSize(file.getSize())
                .storagePath(filePath.toString())
                .isPasswordProtected(password != null && !password.isEmpty())
                .processed(false)
                .build();

        document = documentRepository.save(document);
        log.info("Saved document {} for user {}", document.getId(), userId);

        // Process document asynchronously (in real app, use @Async or message queue)
        try {
            processDocument(document, password);
        } catch (Exception e) {
            log.error("Error processing document {}: {}", document.getId(), e.getMessage(), e);
            // Document is saved but not processed
        }

        return toDocumentResponse(document);
    }

    /**
     * Process document: extract text, chunk, generate embeddings, store vectors
     */
    @Transactional
    public void processDocument(Document document, String password) {
        try {
            File file = new File(document.getStoragePath());

            // Extract text based on file type
            ProcessedContent content = extractText(file, document.getFileType(), password);

            if (content.getRequiresPassword() != null && content.getRequiresPassword()) {
                log.warn("Document {} requires password", document.getId());
                return;
            }

            if (content.getError() != null) {
                log.error("Error processing document {}: {}", document.getId(), content.getError());
                return;
            }

            String text = content.getText();
            if (text == null || text.isEmpty()) {
                log.warn("No text extracted from document {}", document.getId());
                return;
            }

            // Update preview text
            String previewText = text.length() > 500 ? text.substring(0, 500) + "..." : text;
            document.setPreviewText(previewText);

            // Chunk the text
            List<String> chunks = textChunkingService.chunkText(text);
            log.info("Created {} chunks for document {}", chunks.size(), document.getId());

            // Generate embeddings for all chunks
            List<List<Float>> embeddings = embeddingService.generateEmbeddings(chunks);

            // Store chunks with embeddings
            int chunkIndex = 0;
            for (int i = 0; i < chunks.size(); i++) {
                String chunkText = chunks.get(i);
                List<Float> embedding = i < embeddings.size() ? embeddings.get(i) : new ArrayList<>();

                if (!embedding.isEmpty()) {
                    DocumentChunk chunk = DocumentChunk.builder()
                            .documentId(document.getId())
                            .chunkIndex(chunkIndex++)
                            .content(chunkText)
                            .build();

                    chunk = documentChunkRepository.save(chunk);

                    // Store in vector database
                    String embeddingId = vectorStoreService.storeChunkWithEmbedding(chunk, embedding);
                    chunk.setEmbeddingId(embeddingId);
                    documentChunkRepository.save(chunk);
                }
            }

            // Mark document as processed
            document.setProcessed(true);
            document.setTotalChunks(chunkIndex);
            documentRepository.save(document);

            log.info("Successfully processed document {} with {} chunks", document.getId(), chunkIndex);

        } catch (Exception e) {
            log.error("Error in processDocument: {}", e.getMessage(), e);
        }
    }

    /**
     * Extract text from file based on type
     */
    private ProcessedContent extractText(File file, String fileType, String password) {
        if (fileType.equalsIgnoreCase("PDF")) {
            return pdfProcessingService.extractText(file, password);
        } else if (fileType.equalsIgnoreCase("EXCEL")) {
            return excelProcessingService.extractText(file, password);
        } else {
            return ProcessedContent.builder()
                    .error("Unsupported file type: " + fileType)
                    .build();
        }
    }

    /**
     * Search documents using RAG
     */
    public List<VectorSearchResult> searchDocuments(String query, String userId, int limit) {
        // Generate embedding for query
        List<Float> queryEmbedding = embeddingService.generateEmbedding(query);

        if (queryEmbedding.isEmpty()) {
            log.error("Failed to generate embedding for query");
            return new ArrayList<>();
        }

        // Search similar chunks
        return vectorStoreService.searchSimilar(queryEmbedding, limit, userId);
    }

    /**
     * Get all documents for a user
     */
    public List<DocumentResponse> getUserDocuments(String userId) {
        return documentRepository.findByUserIdOrderByUploadDateDesc(userId)
                .stream()
                .map(this::toDocumentResponse)
                .collect(Collectors.toList());
    }

    /**
     * Get document by ID
     */
    public DocumentResponse getDocument(UUID documentId) {
        Document document = documentRepository.findById(documentId)
                .orElseThrow(() -> new IllegalArgumentException("Document not found"));
        return toDocumentResponse(document);
    }

    /**
     * Delete document
     */
    @Transactional
    public void deleteDocument(UUID documentId) {
        Document document = documentRepository.findById(documentId)
                .orElseThrow(() -> new IllegalArgumentException("Document not found"));

        // Delete from vector store
        vectorStoreService.deleteChunksForDocument(documentId);

        // Delete chunks
        documentChunkRepository.deleteByDocumentId(documentId);

        // Delete file
        try {
            Files.deleteIfExists(Paths.get(document.getStoragePath()));
        } catch (IOException e) {
            log.error("Error deleting file: {}", e.getMessage());
        }

        // Delete document
        documentRepository.delete(document);

        log.info("Deleted document {}", documentId);
    }

    /**
     * Convert entity to response DTO
     */
    private DocumentResponse toDocumentResponse(Document document) {
        return DocumentResponse.builder()
                .id(document.getId())
                .filename(document.getFilename())
                .fileType(document.getFileType())
                .fileSize(document.getFileSize())
                .isPasswordProtected(document.getIsPasswordProtected())
                .uploadDate(document.getUploadDate())
                .processed(document.getProcessed())
                .previewText(document.getPreviewText())
                .totalChunks(document.getTotalChunks())
                .build();
    }

    /**
     * Determine file type from filename
     */
    private String getFileType(String filename) {
        String lower = filename.toLowerCase();
        if (lower.endsWith(".pdf")) {
            return "PDF";
        } else if (lower.endsWith(".xls") || lower.endsWith(".xlsx")) {
            return "EXCEL";
        } else {
            return "UNKNOWN";
        }
    }
}
