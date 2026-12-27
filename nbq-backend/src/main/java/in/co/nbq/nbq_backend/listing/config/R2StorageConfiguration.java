package in.co.nbq.nbq_backend.listing.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import software.amazon.awssdk.auth.credentials.AwsBasicCredentials;
import software.amazon.awssdk.auth.credentials.StaticCredentialsProvider;
import software.amazon.awssdk.regions.Region;
import software.amazon.awssdk.services.s3.S3Client;
import software.amazon.awssdk.services.s3.S3Configuration;

import java.net.URI;

@Configuration
@ConditionalOnProperty(prefix = "nbq.image-storage", name = "provider", havingValue = "r2")
public class R2StorageConfiguration {
    @Bean(destroyMethod = "close")
    public S3Client r2S3Client(
            @Value("${nbq.r2.account-id:}") String accountId,
            @Value("${nbq.r2.access-key-id:}") String accessKeyId,
            @Value("${nbq.r2.secret-access-key:}") String secretAccessKey,
            @Value("${nbq.r2.bucket:}") String bucket,
            @Value("${nbq.r2.public-base-url:}") String publicBaseUrl
    ) {
        if (accountId.isBlank() || accessKeyId.isBlank() || secretAccessKey.isBlank()
                || bucket.isBlank() || publicBaseUrl.isBlank()) {
            throw new IllegalStateException(
                    "R2 requires R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, "
                            + "R2_BUCKET, and R2_PUBLIC_BASE_URL."
            );
        }
        if (!accountId.matches("[A-Fa-f0-9]{32}")) {
            throw new IllegalStateException("R2_ACCOUNT_ID must be the 32-character Cloudflare account ID.");
        }
        URI publicUri = URI.create(publicBaseUrl);
        if (!"https".equalsIgnoreCase(publicUri.getScheme())
                || publicUri.getHost() == null
                || publicUri.getRawQuery() != null
                || publicUri.getRawFragment() != null) {
            throw new IllegalStateException("R2_PUBLIC_BASE_URL must be an HTTPS URL.");
        }

        return S3Client.builder()
                .endpointOverride(URI.create("https://" + accountId + ".r2.cloudflarestorage.com"))
                .region(Region.of("auto"))
                .credentialsProvider(StaticCredentialsProvider.create(
                        AwsBasicCredentials.create(accessKeyId, secretAccessKey)
                ))
                .serviceConfiguration(S3Configuration.builder().pathStyleAccessEnabled(true).build())
                .build();
    }
}
