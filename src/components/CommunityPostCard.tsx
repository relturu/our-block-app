import React, { useState } from "react";
import { View, Text, TouchableOpacity, StyleSheet, TextInput } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import type { CommunityPost, UserContribution } from "../types";

interface Props {
  post: CommunityPost;
  onAddContribution: (postId: string, contribution: UserContribution) => void;
  liked: boolean;
  onLike: () => void;
}

const TAG_COLORS: Record<string, { bg: string; text: string }> = {
  Tip: { bg: "#dcfce7", text: "#15803d" },
  Question: { bg: "#fef3c7", text: "#92400e" },
  Update: { bg: "#dbeafe", text: "#1d4ed8" },
  Photo: { bg: "#fce7f3", text: "#9d174d" },
};

export default function CommunityPostCard({ post, onAddContribution, liked, onLike }: Props) {
  const [expanded, setExpanded] = useState(false);
  const [replyText, setReplyText] = useState("");

  function submitReply() {
    if (!replyText.trim()) return;
    const contribution: UserContribution = {
      id: `uc-${Date.now()}`,
      author: "You",
      authorRole: "Member",
      text: replyText.trim(),
      createdAt: "just now",
      isMine: true,
    };
    onAddContribution(post.id, contribution);
    setReplyText("");
  }

  return (
    <View style={styles.card}>
      {post.pinned && (
        <View style={styles.pinnedBadge}>
          <Ionicons name="pin" size={11} color="#2563eb" />
          <Text style={styles.pinnedText}>Pinned</Text>
        </View>
      )}
      <View style={styles.header}>
        <Text style={styles.publisher}>{post.publisherName}</Text>
      </View>
      <Text style={styles.title}>{post.title}</Text>
      <Text style={styles.content} numberOfLines={expanded ? undefined : 3}>{post.content}</Text>

      {post.eventRef && (
        <View style={styles.eventRef}>
          <Ionicons name="calendar-outline" size={13} color="#2563eb" />
          <View style={styles.eventRefInfo}>
            <Text style={styles.eventRefTitle}>{post.eventRef.title}</Text>
            <Text style={styles.eventRefMeta}>{post.eventRef.date} · {post.eventRef.location}</Text>
          </View>
        </View>
      )}

      <View style={styles.footer}>
        <TouchableOpacity style={styles.reactions} onPress={onLike}>
          <Ionicons
            name={liked ? "heart" : "heart-outline"}
            size={15}
            color={liked ? "#e11d48" : "#64748b"}
          />
          <Text style={[styles.reactionsText, liked && styles.reactionsLiked]}>
            {post.reactions + (liked ? 1 : 0)}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => setExpanded((e) => !e)}>
          <Text style={styles.showMore}>
            {expanded ? "Show less" : `${post.contributions.length} replies`}
          </Text>
        </TouchableOpacity>
      </View>

      {expanded && (
        <View style={styles.contributions}>
          {post.contributions.map((c) => {
            const tagStyle = c.tag ? TAG_COLORS[c.tag] : null;
            return (
              <View key={c.id} style={[styles.contribution, c.isMine && styles.mine]}>
                <View style={styles.contribHeader}>
                  <Text style={styles.contribAuthor}>{c.author}</Text>
                  {c.tag && tagStyle && (
                    <View style={[styles.tagBadge, { backgroundColor: tagStyle.bg }]}>
                      <Text style={[styles.tagBadgeText, { color: tagStyle.text }]}>{c.tag}</Text>
                    </View>
                  )}
                  <Text style={styles.contribTime}>{c.createdAt}</Text>
                </View>
                <Text style={styles.contribText}>{c.text}</Text>
              </View>
            );
          })}
          <View style={styles.replyRow}>
            <TextInput
              style={styles.replyInput}
              placeholder="Add a reply..."
              placeholderTextColor="#94a3b8"
              value={replyText}
              onChangeText={setReplyText}
              multiline
            />
            <TouchableOpacity style={styles.sendBtn} onPress={submitReply}>
              <Ionicons name="send" size={16} color="#fff" />
            </TouchableOpacity>
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#fff",
    borderRadius: 14,
    marginBottom: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: "#e2e8f0",
  },
  pinnedBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginBottom: 6,
  },
  pinnedText: {
    fontSize: 11,
    fontWeight: "600",
    color: "#2563eb",
  },
  header: {
    marginBottom: 4,
  },
  publisher: {
    fontSize: 12,
    color: "#64748b",
    fontWeight: "500",
  },
  title: {
    fontSize: 15,
    fontWeight: "700",
    color: "#0f172a",
    marginBottom: 6,
    lineHeight: 20,
  },
  content: {
    fontSize: 13,
    color: "#334155",
    lineHeight: 19,
    marginBottom: 10,
  },
  eventRef: {
    flexDirection: "row",
    alignItems: "flex-start",
    backgroundColor: "#eff6ff",
    borderRadius: 10,
    padding: 10,
    marginBottom: 10,
    gap: 6,
  },
  eventRefInfo: {
    flex: 1,
  },
  eventRefTitle: {
    fontSize: 13,
    fontWeight: "600",
    color: "#1d4ed8",
  },
  eventRefMeta: {
    fontSize: 11,
    color: "#3b82f6",
    marginTop: 2,
  },
  footer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: "#f1f5f9",
  },
  reactions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  reactionsText: {
    fontSize: 13,
    color: "#64748b",
    fontWeight: "500",
  },
  reactionsLiked: {
    color: "#e11d48",
  },
  showMore: {
    fontSize: 13,
    color: "#2563eb",
    fontWeight: "500",
  },
  contributions: {
    marginTop: 12,
    gap: 10,
  },
  contribution: {
    backgroundColor: "#f8fafc",
    borderRadius: 10,
    padding: 10,
  },
  mine: {
    backgroundColor: "#eff6ff",
  },
  contribHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 4,
    flexWrap: "wrap",
  },
  contribAuthor: {
    fontSize: 12,
    fontWeight: "700",
    color: "#0f172a",
  },
  tagBadge: {
    borderRadius: 8,
    paddingHorizontal: 6,
    paddingVertical: 1,
  },
  tagBadgeText: {
    fontSize: 10,
    fontWeight: "600",
  },
  contribTime: {
    fontSize: 11,
    color: "#94a3b8",
    marginLeft: "auto",
  },
  contribText: {
    fontSize: 13,
    color: "#334155",
    lineHeight: 18,
  },
  replyRow: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 8,
    marginTop: 4,
  },
  replyInput: {
    flex: 1,
    backgroundColor: "#f1f5f9",
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 13,
    color: "#0f172a",
    maxHeight: 80,
  },
  sendBtn: {
    backgroundColor: "#2563eb",
    borderRadius: 20,
    padding: 8,
  },
});
