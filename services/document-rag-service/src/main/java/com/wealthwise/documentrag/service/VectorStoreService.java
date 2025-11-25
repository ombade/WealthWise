package com.wealthwise.documentrag.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ArrayNode;
import com.fasterxml.jackson.databind.node.ObjectNode;
import com.wealthwise.documentrag.dto.VectorSearchResult;
import com.wealthwise.documentrag.model.DocumentChunk;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;
import reactor.core.publisher.Mono;

import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Service
@Slf4j
@RequiredArgsConstructor
public class VectorStoreService {

    private final WebClient supabaseWebClient;
    private final ObjectMapper objectMapper = new ObjectMapper();

    /**
     * Store document chunk with embedding in Supabase
     */
    public String storeChunkWithEmbedding(DocumentChunk chunk, List<Float> embedding) {
        try {
            // Create JSON payload
            ObjectNode payload = objectMapper.createObjectNode();
            payload.put("id", chunk.getId().toString());
            payload.put("document_id", chunk.getDocumentId().toString());
            payload.put("chunk_index", chunk.getChunkIndex());
            payload.put("content", chunk.getContent());
            payload.put("metadata", chunk.getMetadata());

            // Convert embedding to array
            ArrayNode embeddingArray = objectMapper.createArrayNode();
            for (Float value : embedding) {
                embeddingArray.add(value);
            }
            payload.set("embedding", embeddingArray);

            // Store in Supabase via REST API
            String response = supabaseWebClient.post()
                    .uri("/rest/v1/document_chunks")
                    .bodyValue(payload)
                    .retrieve()
                    .bodyToMono(String.class)
                    .block();

            log.info("Stored chunk {} with embedding", chunk.getId());
            return chunk.getId().toString();

        } catch (Exception e) {
            log.error("Error storing chunk with embedding: {}", e.getMessage(), e);
            return null;
        }
    }

    /**
     * Perform vector similarity search
     */
    public List<VectorSearchResult> searchSimilar(List<Float> queryEmbedding, int limit, String userId) {
        try {
            // Build the RPC call for vector search
            // This assumes you have a PostgreSQL function for vector similarity search
            ObjectNode payload = objectMapper.createObjectNode();

            ArrayNode embeddingArray = objectMapper.createArrayNode();
            for (Float value : queryEmbedding) {
                embeddingArray.add(value);
            }
            payload.set("query_embedding", embeddingArray);
            payload.put("match_count", limit);
            if (userId != null) {
                payload.put("user_id", userId);
            }

            // Call the RPC function (you'll need to create this in Supabase)
            String response = supabaseWebClient.post()
                    .uri("/rest/v1/rpc/match_documents")
                    .bodyValue(payload)
                    .retrieve()
                    .bodyToMono(String.class)
                    .block();

            // Parse results
            return parseSearchResults(response);

        } catch (Exception e) {
            log.error("Error performing vector search: {}", e.getMessage(), e);
            return new ArrayList<>();
        }
    }

    /**
     * Parse search results from JSON response
     */
    private List<VectorSearchResult> parseSearchResults(String jsonResponse) {
        List<VectorSearchResult> results = new ArrayList<>();

        try {
            JsonNode rootNode = objectMapper.readTree(jsonResponse);

            if (rootNode.isArray()) {
                for (JsonNode node : rootNode) {
                    VectorSearchResult result = VectorSearchResult.builder()
                            .chunkId(UUID.fromString(node.get("id").asText()))
                            .documentId(UUID.fromString(node.get("document_id").asText()))
                            .content(node.get("content").asText())
                            .similarity(node.has("similarity") ? node.get("similarity").asDouble() : 0.0)
                            .metadata(node.has("metadata") ? node.get("metadata").toString() : null)
                            .build();

                    results.add(result);
                }
            }
        } catch (Exception e) {
            log.error("Error parsing search results: {}", e.getMessage());
        }

        return results;
    }

    /**
     * Delete all chunks for a document
     */
    public void deleteChunksForDocument(UUID documentId) {
        try {
            supabaseWebClient.delete()
                    .uri(uriBuilder -> uriBuilder
                            .path("/rest/v1/document_chunks")
                            .queryParam("document_id", "eq." + documentId.toString())
                            .build())
                    .retrieve()
                    .bodyToMono(Void.class)
                    .block();

            log.info("Deleted chunks for document {}", documentId);
        } catch (Exception e) {
            log.error("Error deleting chunks: {}", e.getMessage());
        }
    }
}
