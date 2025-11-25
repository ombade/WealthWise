package com.wealthwise.documentrag.service;

import com.wealthwise.documentrag.dto.ProcessedContent;
import lombok.extern.slf4j.Slf4j;
import org.apache.poi.hssf.usermodel.HSSFWorkbook;
import org.apache.poi.poifs.crypt.Decryptor;
import org.apache.poi.poifs.crypt.EncryptionInfo;
import org.apache.poi.poifs.filesystem.POIFSFileSystem;
import org.apache.poi.ss.usermodel.*;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.springframework.stereotype.Service;

import java.io.File;
import java.io.FileInputStream;
import java.io.IOException;
import java.io.InputStream;
import java.security.GeneralSecurityException;

@Service
@Slf4j
public class ExcelProcessingService {

    /**
     * Extract text from Excel file with optional password protection
     */
    public ProcessedContent extractText(File excelFile, String password) {
        ProcessedContent.ProcessedContentBuilder builder = ProcessedContent.builder();

        try {
            Workbook workbook = loadWorkbook(excelFile, password);

            if (workbook == null) {
                return builder
                        .requiresPassword(true)
                        .error("Document is password protected")
                        .build();
            }

            StringBuilder textBuilder = new StringBuilder();
            int sheetCount = workbook.getNumberOfSheets();

            // Extract text from all sheets
            for (int i = 0; i < sheetCount; i++) {
                Sheet sheet = workbook.getSheetAt(i);
                textBuilder.append("Sheet: ").append(sheet.getSheetName()).append("\n\n");

                for (Row row : sheet) {
                    for (Cell cell : row) {
                        String cellValue = getCellValueAsString(cell);
                        if (cellValue != null && !cellValue.isEmpty()) {
                            textBuilder.append(cellValue).append("\t");
                        }
                    }
                    textBuilder.append("\n");
                }
                textBuilder.append("\n");
            }

            workbook.close();

            return builder
                    .text(textBuilder.toString())
                    .fileType("EXCEL")
                    .pageCount(sheetCount)
                    .requiresPassword(false)
                    .build();

        } catch (Exception e) {
            log.error("Error processing Excel file: {}", e.getMessage(), e);

            if (e.getMessage() != null && e.getMessage().contains("password")) {
                return builder
                        .requiresPassword(true)
                        .error("Invalid password or password required")
                        .build();
            }

            return builder
                    .error("Failed to process Excel file: " + e.getMessage())
                    .build();
        }
    }

    /**
     * Load Excel workbook with optional password
     */
    private Workbook loadWorkbook(File excelFile, String password) throws IOException, GeneralSecurityException {
        String filename = excelFile.getName().toLowerCase();

        // Handle password-protected files
        if (password != null && !password.isEmpty()) {
            return loadPasswordProtectedWorkbook(excelFile, password);
        }

        // Try to open without password
        try (FileInputStream fis = new FileInputStream(excelFile)) {
            if (filename.endsWith(".xlsx")) {
                return new XSSFWorkbook(fis);
            } else if (filename.endsWith(".xls")) {
                return new HSSFWorkbook(fis);
            } else {
                throw new IOException("Unsupported file format");
            }
        } catch (Exception e) {
            // If it fails, it might be password protected
            if (e.getMessage() != null && e.getMessage().contains("encrypted")) {
                return null; // Signal that password is required
            }
            throw e;
        }
    }

    /**
     * Load password-protected Excel workbook
     */
    private Workbook loadPasswordProtectedWorkbook(File excelFile, String password)
            throws IOException, GeneralSecurityException {

        try (FileInputStream fis = new FileInputStream(excelFile);
                POIFSFileSystem filesystem = new POIFSFileSystem(fis)) {

            EncryptionInfo info = new EncryptionInfo(filesystem);
            Decryptor decryptor = Decryptor.getInstance(info);

            if (!decryptor.verifyPassword(password)) {
                throw new IOException("Invalid password");
            }

            try (InputStream dataStream = decryptor.getDataStream(filesystem)) {
                return new XSSFWorkbook(dataStream);
            }
        }
    }

    /**
     * Convert cell value to string
     */
    private String getCellValueAsString(Cell cell) {
        if (cell == null) {
            return "";
        }

        switch (cell.getCellType()) {
            case STRING:
                return cell.getStringCellValue();
            case NUMERIC:
                if (DateUtil.isCellDateFormatted(cell)) {
                    return cell.getDateCellValue().toString();
                } else {
                    return String.valueOf(cell.getNumericCellValue());
                }
            case BOOLEAN:
                return String.valueOf(cell.getBooleanCellValue());
            case FORMULA:
                return cell.getCellFormula();
            case BLANK:
                return "";
            default:
                return "";
        }
    }

    /**
     * Get preview text (first 500 characters)
     */
    public String getPreviewText(File excelFile, String password) {
        ProcessedContent content = extractText(excelFile, password);
        if (content.getText() != null && content.getText().length() > 500) {
            return content.getText().substring(0, 500) + "...";
        }
        return content.getText();
    }
}
