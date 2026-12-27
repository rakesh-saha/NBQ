package in.co.nbq.nbq_backend.listing.exception;

import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.multipart.MaxUploadSizeExceededException;

import java.time.Instant;

@RestControllerAdvice
public class ApiExceptionHandler {
    @ExceptionHandler(MaxUploadSizeExceededException.class)
    public ResponseEntity<ApiErrorDto> handleUploadTooLarge() {
        return error(HttpStatus.PAYLOAD_TOO_LARGE, "Uploaded images exceed the configured size limit.");
    }

    @ExceptionHandler(DataIntegrityViolationException.class)
    public ResponseEntity<ApiErrorDto> handleConflict() {
        return error(HttpStatus.CONFLICT, "A listing with the same unique fields already exists.");
    }

    private ResponseEntity<ApiErrorDto> error(HttpStatus status, String message) {
        return ResponseEntity.status(status)
                .body(new ApiErrorDto(Instant.now(), status.value(), message));
    }

    public record ApiErrorDto(Instant timestamp, int status, String message) {
    }
}
