import * as React from "react";
import {
  Html,
  Head,
  Body,
  Container,
  Preview,
  Heading,
  Section,
  Text,
  Hr,
} from "@react-email/components";

interface VerificationEmailProps {
  username: string;
  otp: string;
}

export default function VerificationEmail({
  username,
  otp,
}: VerificationEmailProps) {
  return (
    <Html lang="en">
      <Head />
      <Preview>CodePulse AI Verification Code: {otp}</Preview>
      <Body style={main}>
        <Container style={container}>
          {/* Brand Header */}
          <Section style={header}>
            <Heading as="h1" style={brand}>
              CodePulse <span style={brandAccent}>AI</span>
            </Heading>
          </Section>

          <Hr style={divider} />

          {/* Main Content */}
          <Section style={content}>
            <Heading as="h2" style={heading}>
              Hello {username},
            </Heading>
            <Text style={paragraph}>
              CodePulse AI par account banane ke liye thanks! Apna account verify
              karne ke liye neeche diya gaya 6-digit OTP use karo:
            </Text>

            {/* OTP Box */}
            <Section style={otpContainer}>
              <Text style={otpText}>{otp}</Text>
            </Section>

            <Text style={expiryText}>
              Ye code <strong>1 ghante</strong> mein expire ho jayega.
            </Text>
          </Section>

          <Hr style={divider} />

          {/* Footer */}
          <Section style={footer}>
            <Text style={footerText}>
              Agar aapne ye account nahi banaya hai, to is email ko safely ignore
              kar sakte ho.
            </Text>
          </Section>
        </Container>
      </Body>
    </Html>
  );
}

// --- Styles ---

const main = {
  backgroundColor: "#0a0a0f",
  fontFamily:
    '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
  padding: "40px 16px",
};

const container = {
  backgroundColor: "#11131a",
  border: "1px solid #1f2937",
  borderRadius: "12px",
  margin: "0 auto",
  maxWidth: "480px",
  overflow: "hidden",
};

const header = {
  padding: "24px 32px 16px",
  textAlign: "center" as const,
};

const brand = {
  color: "#f9fafb",
  fontSize: "22px",
  fontWeight: "700",
  letterSpacing: "0.5px",
  margin: "0",
};

const brandAccent = {
  color: "#00f0ff",
};

const divider = {
  borderColor: "#1f2937",
  margin: "0",
};

const content = {
  padding: "28px 32px",
};

const heading = {
  color: "#f9fafb",
  fontSize: "20px",
  fontWeight: "600",
  margin: "0 0 12px",
};

const paragraph = {
  color: "#d1d5db",
  fontSize: "15px",
  lineHeight: "24px",
  margin: "0 0 24px",
};

const otpContainer = {
  backgroundColor: "#0b1720",
  border: "1px dashed #00f0ff",
  borderRadius: "8px",
  margin: "0 auto 20px",
  padding: "16px",
  textAlign: "center" as const,
};

const otpText = {
  color: "#00f0ff",
  fontSize: "32px",
  fontWeight: "700",
  letterSpacing: "10px",
  margin: "0",
  fontFamily: "monospace",
};

const expiryText = {
  color: "#9ca3af",
  fontSize: "13px",
  margin: "0",
  textAlign: "center" as const,
};

const footer = {
  padding: "16px 32px 24px",
  textAlign: "center" as const,
};

const footerText = {
  color: "#6b7280",
  fontSize: "12px",
  lineHeight: "18px",
  margin: "0",
};