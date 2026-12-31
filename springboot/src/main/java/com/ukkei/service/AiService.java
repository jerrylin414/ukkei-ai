package com.ukkei.service;

import com.ukkei.client.AiServiceClient;
import com.ukkei.client.ScamCheckResult;
import com.ukkei.common.BizException;
import com.ukkei.security.AuthUser;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.Map;

@Slf4j
@Service
@RequiredArgsConstructor
public class AiService {

    private final AiServiceClient aiClient;
    private final FamilyService familyService;
    private final ObjectMapper objectMapper;

    /** 诈骗检查：转发 Python，游客可用。 */
    public ScamCheckResult scamCheck(MultipartFile file, String text, Long familyId, AuthUser user) {
        boolean hasFile = file != null && !file.isEmpty();
        boolean hasText = text != null && !text.isBlank();
        if (!hasFile && !hasText) {
            throw BizException.badRequest("請上傳截圖或者輸入訊息內容");
        }
        if (familyId != null && user != null) {
            familyService.assertAccess(familyId, user.id());
        }

        byte[] bytes = null;
        String filename = null;
        String contentType = null;
        if (hasFile) {
            try {
                bytes = file.getBytes();
            } catch (IOException e) {
                throw BizException.badRequest("讀取檔案失敗");
            }
            filename = file.getOriginalFilename();
            contentType = file.getContentType();
        }

        Map<String, Object> result;
        try {
            result = aiClient.scamCheck(bytes, filename, contentType, hasText ? text.trim() : "");
        } catch (Exception e) {
            log.warn("AI 服務調用失敗: {}", e.getMessage());
            throw BizException.aiUnavailable("AI 服務暫時不可用，請稍後再試");
        }

        if (result == null) {
            throw BizException.aiUnavailable("AI 服務無回應");
        }

        return objectMapper.convertValue(result, ScamCheckResult.class);
    }

    /** 信件解釋：殼階段先返 501 樁 */
    public ScamCheckResult letterExplain(MultipartFile file, Long familyId, AuthUser user) {
        throw new BizException(com.ukkei.common.ErrorCode.NOT_IMPLEMENTED, "信件解释尚未接入");
    }
}