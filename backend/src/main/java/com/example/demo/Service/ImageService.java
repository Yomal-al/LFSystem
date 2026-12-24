package com.example.demo.Service;

import com.cloudinary.Cloudinary;
import com.cloudinary.utils.ObjectUtils;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.support.TransactionTemplate;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import java.io.IOException;
import java.util.Map;
import java.util.Set;

@Slf4j
@Service
@RequiredArgsConstructor
public class ImageService {
    private static final Set<String> ALLOWED_TYPES =
            Set.of("image/jpeg", "image/png", "image/webp");

    private final Cloudinary cloudinary;

    public record UploadedImage(String url, String publicId) {}

    public UploadedImage upload(MultipartFile image) {
        String type = image.getContentType();
        if (image.isEmpty() || type == null || !ALLOWED_TYPES.contains(type)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Photo must be a JPG, PNG or WEBP image");
        }

        try {
            Map<?, ?> result = cloudinary.uploader().upload(
                    image.getBytes(),
                    ObjectUtils.asMap(
                            "folder", "lfs/items",
                            "resource_type", "image",
                            "allowed_formats", new String[]{"jpg", "png", "webp"}));

            return new UploadedImage(
                    (String) result.get("secure_url"),
                    (String) result.get("public_id"));
        } catch (IOException | RuntimeException ex) {
            log.error("Cloudinary upload failed", ex);
            throw new ResponseStatusException(
                    HttpStatus.BAD_GATEWAY, "Photo could not be uploaded", ex);
        }
    }

    public void delete(String publicId) {
        try {
            cloudinary.uploader().destroy(publicId, ObjectUtils.emptyMap());
        } catch (IOException | RuntimeException ex) {
            log.warn("Could not delete photo {}", publicId, ex);
        }
    }
}
