package com.wealthwise.documentrag.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ProcessedContent {
    private String text;
    private String fileType;
    private Integer pageCount;
    private Boolean requiresPassword;
    private String error;
}
