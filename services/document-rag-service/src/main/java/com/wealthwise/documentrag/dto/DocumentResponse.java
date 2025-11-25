package com.wealthwise.documentrag.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class DocumentResponse {
    private UUID id;
    private String filename;
    private String fileType;
    private Long fileSize;
    private Boolean isPasswordProtected;
    private LocalDateTime uploadDate;
    private Boolean processed;
    private String previewText;
    private Integer totalChunks;
}
