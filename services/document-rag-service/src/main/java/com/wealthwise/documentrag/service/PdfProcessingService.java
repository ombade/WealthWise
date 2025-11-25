package com.wealthwise.documentrag.service;

import com.wealthwise.documentrag.dto.ProcessedContent;
import lombok.extern.slf4j.Slf4j;
import org.apache.pdfbox.Loader;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.text.PDFTextStripper;
import org.springframework.stereotype.Service;

import java.io.File;
import java.io.IOException;

@Service
@Slf4j
public class PdfProcessingService {

    /**
     * Extract text from PDF file with optional password protection
     */
    public ProcessedContent extractText(File pdfFile, String password) {
        ProcessedContent.ProcessedContentBuilder builder = ProcessedContent.builder();

        try (PDDocument document = loadDocument(pdfFile, password)) {

            // Check if document is encrypted and password is required
            if (document.isEncrypted() && password == null) {
                return builder
                        .requiresPassword(true)
                        .error("Document is password protected")
                        .build();
            }

            // Extract text
            PDFTextStripper stripper = new PDFTextStripper();
            String text = stripper.getText(document);

            return builder
                    .text(text)
                    .fileType("PDF")
                    .pageCount(document.getNumberOfPages())
                    .requiresPassword(false)
                    .build();

        } catch (IOException e) {
            log.error("Error processing PDF: {}", e.getMessage(), e);

            // Check if error is due to wrong password
            if (e.getMessage() != null && e.getMessage().contains("password")) {
                return builder
                        .requiresPassword(true)
                        .error("Invalid password or password required")
                        .build();
            }

            return builder
                    .error("Failed to process PDF: " + e.getMessage())
                    .build();
        }
    }

    /**
     * Load PDF document with optional password
     */
    private PDDocument loadDocument(File pdfFile, String password) throws IOException {
        if (password != null && !password.isEmpty()) {
            return Loader.loadPDF(pdfFile, password);
        } else {
            return Loader.loadPDF(pdfFile);
        }
    }

    /**
     * Extract text from specific page range
     */
    public String extractTextFromPages(File pdfFile, String password, int startPage, int endPage) throws IOException {
        try (PDDocument document = loadDocument(pdfFile, password)) {
            PDFTextStripper stripper = new PDFTextStripper();
            stripper.setStartPage(startPage);
            stripper.setEndPage(endPage);
            return stripper.getText(document);
        }
    }

    /**
     * Get preview text (first 500 characters)
     */
    public String getPreviewText(File pdfFile, String password) {
        ProcessedContent content = extractText(pdfFile, password);
        if (content.getText() != null && content.getText().length() > 500) {
            return content.getText().substring(0, 500) + "...";
        }
        return content.getText();
    }
}
