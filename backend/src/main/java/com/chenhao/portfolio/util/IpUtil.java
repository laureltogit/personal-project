package com.chenhao.portfolio.util;

import javax.servlet.http.HttpServletRequest;

public class IpUtil {
    public static String ip(HttpServletRequest request) {
        String xff = request.getHeader("X-Forwarded-For");
        if (xff != null && !xff.isEmpty()) {
            return xff.split(",")[0].trim();
        }
        return request.getRemoteAddr();
    }

    public static String ua(HttpServletRequest request) {
        String ua = request.getHeader("User-Agent");
        if (ua == null) return "";
        return ua.length() > 500 ? ua.substring(0, 500) : ua;
    }
}