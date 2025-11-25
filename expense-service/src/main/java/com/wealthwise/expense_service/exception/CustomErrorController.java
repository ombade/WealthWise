package com.wealthwise.expense_service.exception;

import jakarta.servlet.RequestDispatcher;
import jakarta.servlet.http.HttpServletRequest;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.web.servlet.error.ErrorController;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDateTime;

@RestController
@Slf4j
public class CustomErrorController implements ErrorController {

    @RequestMapping("/error")
    public ResponseEntity<ErrorResponse> handleError(HttpServletRequest request) {
        Object status = request.getAttribute(RequestDispatcher.ERROR_STATUS_CODE);
        Object exception = request.getAttribute(RequestDispatcher.ERROR_EXCEPTION);
        Object message = request.getAttribute(RequestDispatcher.ERROR_MESSAGE);
        Object path = request.getAttribute(RequestDispatcher.ERROR_REQUEST_URI);

        HttpStatus httpStatus = HttpStatus.INTERNAL_SERVER_ERROR;
        String errorCode = "INTERNAL_SERVER_ERROR";
        String errorMessage = "An unexpected error occurred";

        if (status != null) {
            int statusCode = Integer.parseInt(status.toString());
            httpStatus = HttpStatus.valueOf(statusCode);

            switch (statusCode) {
                case 404:
                    errorCode = "NOT_FOUND";
                    errorMessage = "The requested resource was not found";
                    break;
                case 403:
                    errorCode = "FORBIDDEN";
                    errorMessage = "Access denied";
                    break;
                case 500:
                    errorCode = "INTERNAL_SERVER_ERROR";
                    errorMessage = "An internal server error occurred";
                    break;
                case 503:
                    errorCode = "SERVICE_UNAVAILABLE";
                    errorMessage = "Service is temporarily unavailable. Please try again later.";
                    break;
                default:
                    errorCode = "HTTP_ERROR";
                    errorMessage = message != null ? message.toString() : "An error occurred";
            }
        }

        if (exception != null && exception instanceof Exception) {
            Exception ex = (Exception) exception;
            log.error("Error occurred: {}", ex.getMessage(), ex);
            if (errorMessage.equals("An unexpected error occurred") && ex.getMessage() != null) {
                errorMessage = ex.getMessage();
            }
        }

        ErrorResponse errorResponse = ErrorResponse.builder()
                .error(errorCode)
                .message(errorMessage)
                .path(path != null ? path.toString() : request.getRequestURI())
                .timestamp(LocalDateTime.now())
                .build();

        log.error("Error {}: {} - Path: {}", httpStatus.value(), errorMessage, path);

        return ResponseEntity.status(httpStatus).body(errorResponse);
    }
}

