package com.example.ticketmanagement.service;

import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

import java.security.SecureRandom;
import java.time.LocalDateTime;

@Service
public class EmailService {

    private final JavaMailSender mailSender;
    private static final SecureRandom random = new SecureRandom();

    public EmailService(JavaMailSender mailSender) {
        this.mailSender = mailSender;
    }

    /**
     * Generate a 6-digit OTP token
     */
    public String generateOTP() {
        int otp = 100000 + random.nextInt(900000); // 6-digit number
        return String.valueOf(otp);
    }

    /**
     * Send verification OTP email
     */
    public void sendVerificationEmail(String toEmail, String userName, String otp) {
        SimpleMailMessage message = new SimpleMailMessage();
        message.setFrom("aniketsingh5566@yahoo.com");
        message.setTo(toEmail);
        message.setSubject("Email Verification - Ticket Management System");
        message.setText(
            "Hello " + userName + ",\n\n" +
            "Thank you for registering with our Ticket Management System.\n\n" +
            "Your verification code is: " + otp + "\n\n" +
            "This code will expire in 24 hours.\n\n" +
            "If you did not create an account, please ignore this email.\n\n" +
            "Best regards,\n" +
            "Ticket Management Team"
        );
        
        mailSender.send(message);
    }

    /**
     * Send ticket created notification to user
     */
    public void sendTicketCreatedEmail(String toEmail, String userName, Long ticketId, String ticketTitle) {
        SimpleMailMessage message = new SimpleMailMessage();
        message.setFrom("aniketsingh5566@yahoo.com");
        message.setTo(toEmail);
        message.setSubject("New Ticket Created #" + ticketId);
        message.setText(
            "Hello " + userName + ",\n\n" +
            "Your ticket has been created successfully.\n\n" +
            "Ticket ID: #" + ticketId + "\n" +
            "Title: " + ticketTitle + "\n\n" +
            "We will review your ticket shortly.\n\n" +
            "Best regards,\n" +
            "Support Team"
        );
        
        mailSender.send(message);
    }

    /**
     * Send ticket assignment notification to resolver
     */
    public void sendTicketAssignedEmail(String toEmail, String resolverName, Long ticketId, String ticketTitle, String assignedBy) {
        try {
            System.out.println("Preparing assignment email to: " + toEmail);
            SimpleMailMessage message = new SimpleMailMessage();
            message.setFrom("aniketsingh5566@yahoo.com");
            message.setTo(toEmail);
            message.setSubject("Ticket Assigned to You #" + ticketId);
            message.setText(
                "Hello " + resolverName + ",\n\n" +
                "A ticket has been assigned to you by " + assignedBy + ".\n\n" +
                "Ticket ID: #" + ticketId + "\n" +
                "Title: " + ticketTitle + "\n\n" +
                "Please review and take action.\n\n" +
                "Best regards,\n" +
                "Ticket Management System"
            );
            
            mailSender.send(message);
            System.out.println("Assignment email sent to: " + toEmail);
        } catch (Exception e) {
            System.err.println("Error sending assignment email: " + e.getMessage());
            throw e;
        }
    }

    /**
     * Send ticket status change notification to creator
     */
    public void sendTicketStatusChangeEmail(String toEmail, String userName, Long ticketId, String ticketTitle, String oldStatus, String newStatus, String resolverName) {
        try {
            System.out.println("Preparing status change email to: " + toEmail + " (Status: " + newStatus + ")");
            SimpleMailMessage message = new SimpleMailMessage();
            message.setFrom("aniketsingh5566@yahoo.com");
            message.setTo(toEmail);
            message.setSubject("Ticket Status Updated #" + ticketId);
            
            String statusMessage;
            if ("IN_PROGRESS".equals(newStatus) && resolverName != null) {
                statusMessage = "Your ticket is now in progress with ticket resolver " + resolverName + ".";
            } else if ("CLOSED".equals(newStatus)) {
                statusMessage = "Your ticket has been successfully completed and closed.";
            } else if ("RESOLVED".equals(newStatus)) {
                statusMessage = "Your ticket has been resolved. Please review and confirm.";
            } else if ("PENDING_APPROVAL".equals(newStatus)) {
                statusMessage = "Your ticket is now pending approval.";
            } else {
                statusMessage = "Your ticket status has been updated to " + newStatus + ".";
            }
            
            message.setText(
                "Hello " + userName + ",\n\n" +
                statusMessage + "\n\n" +
                "Ticket ID: #" + ticketId + "\n" +
                "Title: " + ticketTitle + "\n\n" +
                "Best regards,\n" +
                "Support Team"
            );
            
            mailSender.send(message);
            System.out.println("Status change email sent to: " + toEmail);
        } catch (Exception e) {
            System.err.println("Error sending status change email: " + e.getMessage());
            throw e;
        }
    }

    /**
     * Send comment added notification (DISABLED - Comments should not trigger emails)
     */
    @Deprecated
    public void sendCommentAddedEmail(String toEmail, String userName, Long ticketId, String ticketTitle, String commenterName, String comment) {
        // Comments should NOT trigger email notifications
        // This method is deprecated and should not be used
        // Only status changes should send notifications
    }

    /**
     * Send ticket priority change notification
     */
    public void sendTicketPriorityChangeEmail(String toEmail, String userName, Long ticketId, String ticketTitle, String oldPriority, String newPriority) {
        SimpleMailMessage message = new SimpleMailMessage();
        message.setFrom("aniketsingh5566@yahoo.com");
        message.setTo(toEmail);
        message.setSubject("Ticket Priority Updated #" + ticketId);
        message.setText(
            "Hello " + userName + ",\n\n" +
            "Your ticket priority has been updated.\n\n" +
            "Ticket ID: #" + ticketId + "\n" +
            "Title: " + ticketTitle + "\n" +
            "Old Priority: " + oldPriority + "\n" +
            "New Priority: " + newPriority + "\n\n" +
            "Best regards,\n" +
            "Support Team"
        );
        
        mailSender.send(message);
    }
}
