"use client";

import { useSession } from "@/lib/auth-client";
import { UIMessage, useChat } from "@ai-sdk/react";
import { DefaultChatTransport } from "ai";
import { Streamdown } from "streamdown";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import { Bot, BotIcon, Send, Upload, X, FileText, ImageIcon, Loader2 } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useEffect, useRef, useState } from "react";
import ChatHistory from "./chat-history";

interface ChatProps {
  initialMessages: UIMessage[];
  conversationId: string;
  conversationTitle?: string;
}

const Chat = ({
  initialMessages = [],
  conversationId,
  conversationTitle = "New Conversation",
}: ChatProps) => {
  const { data: session } = useSession();
  const router = useRouter();
  const [input, setInput] = useState("");
  const [showModel, setShowModel] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  //CHAT LOGIC
  const { messages, sendMessage, status } = useChat({
    id: conversationId,
    messages: initialMessages,
    transport: new DefaultChatTransport({
      api: "/api/complete-chat",
      prepareSendMessagesRequest: ({ messages, id }) => ({
        body: {
          message: messages[messages.length - 1],
          conversationId: id,
        },
      }),
    }),
  });

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, status]);

  //FILE UPLOAD HANDLERS
  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const maxSize = 5 * 1024 * 1024;
      const allowedTypes = [
        'image/jpeg',
        'image/png',
        'image/gif',
        'application/pdf',
        'text/plain',
        'application/msword'
      ];

      if (file.size > maxSize) {
        setUploadError("File size too large. Maximum size is 5MB.");
        return;
      }

      if (!allowedTypes.includes(file.type)) {
        setUploadError("File type not supported. Please upload images, PDFs, or text documents.");
        return;
      }

      setSelectedFile(file);
      setUploadError(null);
    }
  };

  const handleUpload = async () => {
    if (!selectedFile) return;

    setUploading(true);
    setUploadError(null);

    const formData = new FormData();
    formData.append("file", selectedFile);

    try {
      const response = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Upload failed");
      }

      // If it's an image, add markdown image syntax to input
      const isImage = selectedFile.type.startsWith("image/");
      const fileMarkdown = isImage
        ? `![${selectedFile.name}](${data.url})`
        : `[${selectedFile.name}](${data.url})`;

      setInput(prev => `${prev}\n${fileMarkdown}`.trim());


      // Close modal and reset
      setShowModel(false);
      setSelectedFile(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }

    } catch (error) {
      setUploadError(error instanceof Error ? error.message : "Upload failed. Please try again.");
    } finally {
      setUploading(false);
    }
  };

  const handleRemoveFile = () => {
    setSelectedFile(null);
    setUploadError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return bytes + ' bytes';
    else if (bytes < 1048576) return (bytes / 1024).toFixed(1) + ' KB';
    else return (bytes / 1048576).toFixed(1) + ' MB';
  };

  // RENDER FILE ICON 
  const renderFileIcon = (file: File) => {
    if (file.type.startsWith('image/')) {
      return <ImageIcon className="h-5 w-5 text-blue-500" />;
    } else if (file.type === 'application/pdf') {
      return <FileText className="h-5 w-5 text-red-500" />;
    } else {
      return <FileText className="h-5 w-5 text-gray-500" />;
    }
  };

  // UI 
  return (
    <div className="flex flex-col h-screen bg-white">
      {/* Header */}
      <div className="bg-white border-b border-rose-100 px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Avatar className="h-9 w-9">
              <AvatarImage src={session?.user?.image || ""} />
              <AvatarFallback className="bg-rose-500 text-white font-medium">
                {session?.user?.name?.slice(0, 3) || "U"}
              </AvatarFallback>
            </Avatar>

            <div>
              <h1 className="text-lg font-semibold text-gray-900">
                {conversationTitle}
              </h1>
              <p className="text-sm text-rose-500">Chat with AI Assistant</p>
            </div>
          </div>

          <Button
            variant="outline"
            onClick={() => router.push("/dashboard")}
            className="border-rose-200 text-rose-600 hover:bg-rose-50"
          >
            Back to Dashboard
          </Button>
        </div>
      </div>

      {/* Sidebar */}
      <ChatHistory
        messages={messages}
        conversationTitle={conversationTitle}
      />

      {/* Messages */}
      <div className="flex-1 overflow-x-auto p-6">
        <div className="max-w-4xl mx-auto space-y-6">
          {messages.length === 0 && (
            <div className="text-center py-2">
              <div className="w-16 h-16 mb-6 bg-rose-100 rounded-full flex items-center justify-center">
                <BotIcon className="h-8 w-8 text-rose-500" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                Start Conversation
              </h3>
              <p className="text-gray-500">
                Ask me anything. I am here to help!
              </p>
              <p className="text-sm text-gray-400 mt-2">
                You can also upload files (images, PDFs, documents) by clicking the + button
              </p>
            </div>
          )}

          {messages.map((message) => (
            <div
              key={message.id}
              className={`flex ${message.role === "user" ? "justify-end" : "justify-start"
                }`}
            >
              <div
                className={`flex items-start space-x-3 max-w-2xl ${message.role === "user"
                  ? "flex-row-reverse space-x-reverse"
                  : ""
                  }`}
              >
                <Avatar className="h-7 w-7 flex-shrink-0">
                  {message.role === "user" ? (
                    <>
                      <AvatarImage src={session?.user?.image || ""} />
                      <AvatarFallback className="bg-rose-300 text-white text-xs" />
                    </>
                  ) : (
                    <AvatarFallback className="bg-rose-100">
                      <Bot className="h-3 w-3 text-rose-500" />
                    </AvatarFallback>
                  )}
                </Avatar>

                <div
                  className={`rounded-2xl px-4 py-3 ${message.role === "user"
                    ? "bg-rose-500 text-white"
                    : "bg-gray-50 text-gray-900 border border-gray-100"
                    }`}
                >
                  <div className="text-sm leading-relaxed">
                    {message.parts.map((part, i) =>
                      part.type === "text" ? (
                        <Streamdown key={i}>{part.text}</Streamdown>
                      ) : (
                        <span key={i}>{part.text}</span>
                      )
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Input Area */}
      <div className="bg-white border border-rose-100 p-6">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (input.trim() && status === "ready") {
              sendMessage({ text: input });
              setInput("");
            }
          }}
          className="max-w-4xl mx-auto"
        >
          <div className="flex space-x-3 items-start">
            <div className="relative flex-1">
              <Button
                className="absolute left-3 top-3 h-8 w-8 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-600 p-0"
                onClick={() => setShowModel(true)}
                type="button"
              >
                +
              </Button>
              <input
                className="flex-1 w-full p-3 pl-12 border border-gray-200 rounded-xl 
                focus:ring-2 focus:ring-rose-500 focus:border-transparent outline-none"
                value={input}
                placeholder="Type your message..."
                onChange={(e) => setInput(e.target.value)}
                disabled={status !== "ready"}
              />
            </div>
            <Button
              type="submit"
              disabled={status !== "ready" || !input.trim()}
              className="px-6 bg-rose-500 hover:bg-rose-600 text-white rounded-xl h-12"
            >
              <Send className="h-4 w-4" />
            </Button>
          </div>
        </form>
      </div>

      {/* File Upload Modal */}
      {showModel && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md">
            {/* Modal Header */}
            <div className="flex items-center justify-between p-6 border-b">
              <div>
                <h2 className="text-xl font-semibold text-gray-900">Upload File</h2>
                <p className="text-sm text-gray-500 mt-1">
                  Upload images, PDFs, or documents (max 5MB)
                </p>
              </div>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => {
                  setShowModel(false);
                  setSelectedFile(null);
                  setUploadError(null);
                }}
                className="rounded-full h-8 w-8"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>

            {/* Modal Body */}
            <div className="p-6">
              {!selectedFile ? (
                <>
                  <div
                    className="border-2 border-dashed border-gray-300 rounded-xl p-8 text-center cursor-pointer hover:border-rose-300 transition-colors"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <Upload className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-700 font-medium mb-1">
                      Click to browse files
                    </p>
                    <p className="text-sm text-gray-500">
                      or drag and drop here
                    </p>
                    <p className="text-xs text-gray-400 mt-4">
                      Supports: JPG, PNG, GIF, PDF, DOC, TXT
                    </p>
                  </div>
                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileSelect}
                    className="hidden"
                    accept=".jpg,.jpeg,.png,.gif,.pdf,.txt,.doc,.docx"
                  />
                </>
              ) : (
                <div className="bg-gray-50 rounded-xl p-4">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center space-x-3">
                      {renderFileIcon(selectedFile)}
                      <div>
                        <p className="font-medium text-gray-900 truncate max-w-[200px]">
                          {selectedFile.name}
                        </p>
                        <p className="text-sm text-gray-500">
                          {formatFileSize(selectedFile.size)}
                        </p>
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={handleRemoveFile}
                      className="h-8 w-8 rounded-full"
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              )}

              {/* Error Message */}
              {uploadError && (
                <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg">
                  <p className="text-sm text-red-600">{uploadError}</p>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex space-x-3 mt-6">
                <Button
                  variant="outline"
                  onClick={() => {
                    setShowModel(false);
                    setSelectedFile(null);
                    setUploadError(null);
                  }}
                  className="flex-1"
                  disabled={uploading}
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleUpload}
                  disabled={!selectedFile || uploading}
                  className="flex-1 bg-rose-500 hover:bg-rose-600"
                >
                  {uploading ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Uploading...
                    </>
                  ) : (
                    <>
                      <Upload className="h-4 w-4 mr-2" />
                      Upload
                    </>
                  )}
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Chat;