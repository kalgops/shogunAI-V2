"use client";

import AvatarChatLayout from "@/components/AvatarChatLayout";
import ErrorBoundary from "@/components/ErrorBoundary";

export default function ChatPage() {
  return (
    <ErrorBoundary>
      <AvatarChatLayout />
    </ErrorBoundary>
  );
}
