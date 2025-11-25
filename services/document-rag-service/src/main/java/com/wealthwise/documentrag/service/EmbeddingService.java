package com.wealthwise.documentrag.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ArrayNode;
import com.fasterxml.jackson.databind.node.ObjectNode;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;

import jakarta.annotation.PostConstruct;
import java.util.ArrayList;
import java.util.List;

@Service
@Slf4j
public class EmbeddingService {

    @Value("${gemini.api.key}")
    private String geminiApiKey;

    @Value("${gemini.api.model:embedding-001}")
    private String model;

    @Value("${document.embedding.batch-size:10}")
    private int batchSize;

    private WebClient webClient;
    private final ObjectMapper objectMapper = new ObjectMapper();

    @PostConstruct
    public void init() {
        this.webClient = WebClient.builder()
                .baseUrl("https://generativelanguage.googleapis.com/v1beta/models")
                .build();
        log.info("Initialized Gemini AI Embedding Service with model: {}", model);
    }

    /**
     * Generate embedding for a single text using Gemini AI API
     */
    public List<Float> generateEmbedding(String text) {
        List<String> texts = List.of(text);
        List<List<Float>> embeddings = generateEmbeddings(texts);
        return embeddings.isEmpty() ? new ArrayList<>() : embeddings.get(0);
    }

    /**
     * Generate embeddings for multiple texts in batch
     */
    public List<List<Float>> generateEmbeddings(List<String> texts) {
        List<List<Float>> allEmbeddings = new ArrayList<>();

        // Process in batches
        for (int i = 0; i < texts.size(); i += batchSize) {
            int end = Math.min(i + batchSize, texts.size());
            List<String> batch = texts.subList(i, end);

            try {
                List<List<Float>> batchEmbeddings = generateEmbeddingsBatch(batch);
                allEmbeddings.addAll(batchEmbeddings);
            } catch (Exception e) {
                log.error("Error generating embeddings for batch {}-{}: {}", i, end, e.getMessage());
                // Add empty embeddings for failed batch
                for (int j = 0; j < batch.size(); j++) {
                    allEmbeddings.add(new ArrayList<>());
                }
            }
        }

        return allEmbeddings;
    }

    /**
     * Generate embeddings for a batch of texts using Gemini AI API
     */
    private List<List<Float>> generateEmbeddingsBatch(List<String> texts) {
        List<List<Float>> embeddings = new ArrayList<>();

        try {
            // Gemini API expects one text at a time for embeddings
            for (String text : texts) {
                ObjectNode requestBody = objectMapper.createObjectNode();
                ObjectNode content = objectMapper.createObjectNode();
                ArrayNode parts = objectMapper.createArrayNode();
                ObjectNode part = objectMapper.createObjectNode();
                part.put("text", text);
                parts.add(part);
                content.set("parts", parts);
                requestBody.set("content", content);

                String response = webClient.post()
                        .uri(uriBuilder -> uriBuilder
                                .path("/" + model + ":embedContent")
                                .queryParam("key", geminiApiKey)
                                .build())
                        .bodyValue(requestBody)
                        .retrieve()
                        .bodyToMono(String.class)
                        .block();

                List<Float> embedding = parseEmbedding(response);
                embeddings.add(embedding);
            }

            log.info("Generated {} embeddings", embeddings.size());
            return embeddings;

        } catch (Exception e) {
            log.error("Error calling Gemini API: {}", e.getMessage(), e);
            throw new RuntimeException("Failed to generate embeddings", e);
        }
    }

    /**
     * Parse embedding from Gemini API response
     */
    private List<Float> parseEmbedding(String jsonResponse) {
        List<Float> embedding = new ArrayList<>();

        try {
            JsonNode root = objectMapper.readTree(jsonResponse);
            JsonNode embeddingNode = root.get("embedding");

            if (embeddingNode != null && embeddingNode.has("values")) {
                JsonNode values = embeddingNode.get("values");
                if (values.isArray()) {
                    for (JsonNode value : values) {
                        embedding.add((float) value.asDouble());
                    }
                }
            }
        } catch (Exception e) {
            log.error("Error parsing embedding: {}", e.getMessage());
        }

        return embedding;
    }
}
