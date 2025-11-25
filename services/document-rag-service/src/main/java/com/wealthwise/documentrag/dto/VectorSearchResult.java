package com.wealthwise.documentrag.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;
import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class VectorSearchResult {
    private UUID chunkId;
    private UUID documentId;
    private String content;
    private Double similarity;
    private String metadata;
}
