package in.co.nbq.nbq_backend.listing.service;

import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import org.springframework.beans.factory.support.StaticListableBeanFactory;
import org.springframework.mock.web.MockMultipartFile;
import software.amazon.awssdk.core.sync.RequestBody;
import software.amazon.awssdk.services.s3.S3Client;
import software.amazon.awssdk.services.s3.model.PutObjectRequest;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;

class ListingImageStorageServiceTest {
    @Test
    void storesR2ImageAndReturnsItsPublicUrl() {
        S3Client s3Client = mock(S3Client.class);
        StaticListableBeanFactory beanFactory = new StaticListableBeanFactory();
        beanFactory.addBean("s3Client", s3Client);
        ListingImageStorageService storageService = new ListingImageStorageService(
                "target/test-uploads",
                "r2",
                "nbq-listing-images",
                "https://images.example.com/",
                beanFactory.getBeanProvider(S3Client.class)
        );
        MockMultipartFile image = new MockMultipartFile(
                "image",
                "cover.webp",
                "image/webp",
                new byte[]{1, 2, 3}
        );

        String imageUrl = storageService.store(image);

        assertThat(imageUrl)
                .startsWith("https://images.example.com/listings/")
                .matches("https://images\\.example\\.com/listings/[0-9a-fA-F-]{36}\\.webp");
        ArgumentCaptor<PutObjectRequest> requestCaptor = ArgumentCaptor.forClass(PutObjectRequest.class);
        verify(s3Client).putObject(requestCaptor.capture(), any(RequestBody.class));
        assertThat(requestCaptor.getValue().bucket()).isEqualTo("nbq-listing-images");
        assertThat(requestCaptor.getValue().contentType()).isEqualTo("image/webp");
    }
}
