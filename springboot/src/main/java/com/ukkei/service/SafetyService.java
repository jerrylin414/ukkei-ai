package com.ukkei.service;

import com.baomidou.mybatisplus.core.toolkit.Wrappers;
import com.ukkei.common.BizException;
import com.ukkei.domain.Block;
import com.ukkei.domain.Report;
import com.ukkei.mapper.BlockMapper;
import com.ukkei.mapper.ReportMapper;
import com.ukkei.mapper.UserMapper;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** 拉黑与举报，交友平台的安全底线 */
@Service
@RequiredArgsConstructor
public class SafetyService {

    private final BlockMapper blockMapper;
    private final ReportMapper reportMapper;
    private final UserMapper userMapper;

    @Transactional
    public void block(Long userId, Long targetId) {
        checkTarget(userId, targetId);
        if (!isBlocked(userId, targetId)) {
            Block b = new Block();
            b.setBlockerId(userId);
            b.setBlockedId(targetId);
            blockMapper.insert(b);
        }
    }

    @Transactional
    public void unblock(Long userId, Long targetId) {
        blockMapper.delete(Wrappers.<Block>lambdaQuery()
                .eq(Block::getBlockerId, userId).eq(Block::getBlockedId, targetId));
    }

    @Transactional
    public void report(Long userId, Long targetId, String reason) {
        checkTarget(userId, targetId);
        Report r = new Report();
        r.setReporterId(userId);
        r.setTargetUserId(targetId);
        r.setReason(reason.trim());
        reportMapper.insert(r);
    }

    /** 任一方向拉黑都算互相不可见 */
    public boolean eitherBlocked(Long a, Long b) {
        return isBlocked(a, b) || isBlocked(b, a);
    }

    public boolean isBlocked(Long blockerId, Long blockedId) {
        if (blockerId == null || blockedId == null) return false;
        Long n = blockMapper.selectCount(Wrappers.<Block>lambdaQuery()
                .eq(Block::getBlockerId, blockerId).eq(Block::getBlockedId, blockedId));
        return n != null && n > 0;
    }

    private void checkTarget(Long userId, Long targetId) {
        if (userId.equals(targetId)) throw BizException.badRequest("不能对自己操作");
        if (userMapper.selectById(targetId) == null) throw BizException.notFound("用户不存在");
    }
}
