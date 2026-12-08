'use client';

import React, {
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
  ChatMessage,
  ChatRoom,
  UserCustomization,
  UserRole,
} from '@/lib/platform-types';
import { useApp } from '@/components/AppProvider';
import {
  CustomizedName,
  getCustomTitle,
  RoleBadge,
  UserAvatar,
} from '@/components/UserAvatar';

interface RoomMemberSummary {
  id: string;
  name: string;
  role: UserRole;
  level: number;
  customization: UserCustomization;
}

const REACTION_EMOJIS = ['🔥', '🚀', '❤️', '👍', '💡'];

function ChatMessengerInner() {
  const searchParams = useSearchParams();
  const initialRoomParam = searchParams.get('room') || 'general';

  const {
    user,
    courses,
    shopItems,
    setUserDirect,
    notifyReward,
    openAuthModal,
  } = useApp();

  const [rooms, setRooms] = useState<ChatRoom[]>([]);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [membersByRoom, setMembersByRoom] = useState<
    Record<string, RoomMemberSummary[]>
  >({});
  const [activeRoomId, setActiveRoomId] = useState<string>(initialRoomParam);
  const [roomSearch, setRoomSearch] = useState('');

  // Composer state
  const [text, setText] = useState('');
  const [showCodeBox, setShowCodeBox] = useState(false);
  const [codeBlock, setCodeBlock] = useState('');
  const [isAnnouncement, setIsAnnouncement] = useState(false);
  const [replyTarget, setReplyTarget] = useState<ChatMessage | null>(null);
  const [sending, setSending] = useState(false);

  // Group creation & pin modals (Mentor / Admin)
  const [createGroupOpen, setCreateGroupOpen] = useState(false);
  const [newGroupName, setNewGroupName] = useState('');
  const [newGroupIcon, setNewGroupIcon] = useState('⚡');
  const [newGroupDesc, setNewGroupDesc] = useState('');
  const [newGroupCourse, setNewGroupCourse] = useState('');
  const [newGroupPin, setNewGroupPin] = useState('');

  const [editingPin, setEditingPin] = useState(false);
  const [pinDraft, setPinDraft] = useState('');

  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  const loadChatData = useCallback(async () => {
    try {
      const res = await fetch('/api/chat', { cache: 'no-store' });
      const data = await res.json();
      if (data?.ok) {
        if (Array.isArray(data.rooms)) setRooms(data.rooms);
        if (Array.isArray(data.messages)) setMessages(data.messages);
        if (data.membersByRoom) setMembersByRoom(data.membersByRoom);
      }
    } catch {}
  }, []);

  useEffect(() => {
    loadChatData();
    const interval = setInterval(loadChatData, 3200);
    return () => clearInterval(interval);
  }, [loadChatData]);

  useEffect(() => {
    if (initialRoomParam) {
      setActiveRoomId(initialRoomParam);
    }
  }, [initialRoomParam]);

  const activeRoom = useMemo(
    () => rooms.find((r) => r.id === activeRoomId) ?? rooms[0],
    [rooms, activeRoomId]
  );

  const roomMessages = useMemo(() => {
    if (!activeRoom) return [];
    return messages.filter((m) => m.roomId === activeRoom.id);
  }, [messages, activeRoom]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [roomMessages.length, activeRoom?.id]);

  const generalRooms = useMemo(() => {
    const q = roomSearch.trim().toLowerCase();
    return rooms.filter(
      (r) =>
        r.type === 'general' &&
        (!q || r.name.toLowerCase().includes(q) || r.description.toLowerCase().includes(q))
    );
  }, [rooms, roomSearch]);

  const groupRooms = useMemo(() => {
    const q = roomSearch.trim().toLowerCase();
    return rooms.filter(
      (r) =>
        r.type === 'group' &&
        (!q || r.name.toLowerCase().includes(q) || r.description.toLowerCase().includes(q))
    );
  }, [rooms, roomSearch]);

  const canModerate = user.role === 'mentor' || user.role === 'admin';
  const isMemberOfActiveGroup =
    !activeRoom ||
    activeRoom.type === 'general' ||
    activeRoom.memberIds.includes(user.id) ||
    user.groupIds.includes(activeRoom.id);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeRoom || (!text.trim() && !codeBlock.trim())) return;
    setSending(true);
    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'send_message',
          userId: user.id,
          roomId: activeRoom.id,
          text,
          codeBlock: showCodeBox ? codeBlock : undefined,
          replyToId: replyTarget?.id,
          isAnnouncement: canModerate ? isAnnouncement : false,
        }),
      });
      const data = await res.json();
      if (data?.ok && data.message) {
        setMessages((prev) => [...prev, data.message]);
        setText('');
        setCodeBlock('');
        setShowCodeBox(false);
        setIsAnnouncement(false);
        setReplyTarget(null);
        if (data.user) setUserDirect(data.user);
        if (data.rewardedDaily) {
          notifyReward({
            xp: 80,
            coins: 30,
            reason: 'Ежедневное задание: активность в чате сообщества!',
          });
        }
      }
    } finally {
      setSending(false);
    }
  };

  const handleToggleReaction = async (messageId: string, emoji: string) => {
    const res = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'toggle_reaction',
        userId: user.id,
        messageId,
        emoji,
      }),
    });
    const data = await res.json();
    if (data?.ok && data.message) {
      setMessages((prev) =>
        prev.map((m) => (m.id === messageId ? data.message : m))
      );
    }
  };

  const handleToggleGroupMembership = async (
    room: ChatRoom,
    join: boolean
  ) => {
    const res = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: join ? 'join_group' : 'leave_group',
        userId: user.id,
        roomId: room.id,
      }),
    });
    const data = await res.json();
    if (data?.ok) {
      if (data.user) setUserDirect(data.user);
      if (Array.isArray(data.rooms)) setRooms(data.rooms);
      loadChatData();
    }
  };

  const handleCreateGroup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newGroupName.trim().length < 3) return;
    const res = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'create_group',
        userId: user.id,
        name: newGroupName,
        icon: newGroupIcon,
        description: newGroupDesc,
        courseSlug: newGroupCourse || undefined,
        pinnedNotice: newGroupPin || undefined,
      }),
    });
    const data = await res.json();
    if (data?.ok && data.room) {
      if (Array.isArray(data.rooms)) setRooms(data.rooms);
      if (data.user) setUserDirect(data.user);
      setActiveRoomId(data.room.id);
      setCreateGroupOpen(false);
      setNewGroupName('');
      setNewGroupDesc('');
      setNewGroupPin('');
      loadChatData();
    }
  };

  const handleSavePin = async () => {
    if (!activeRoom) return;
    const res = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'pin_notice',
        userId: user.id,
        roomId: activeRoom.id,
        pinnedNotice: pinDraft,
      }),
    });
    const data = await res.json();
    if (data?.ok && Array.isArray(data.rooms)) {
      setRooms(data.rooms);
      setEditingPin(false);
    }
  };

  const handleDeleteMessage = async (messageId: string) => {
    const res = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'delete_message',
        userId: user.id,
        messageId,
      }),
    });
    const data = await res.json();
    if (data?.ok) {
      setMessages((prev) => prev.filter((m) => m.id !== messageId));
    }
  };

  const activeMembers = activeRoom ? membersByRoom[activeRoom.id] ?? [] : [];
  const linkedCourse = activeRoom?.courseSlug
    ? courses.find((c) => c.slug === activeRoom.courseSlug)
    : undefined;

  return (
    <div style={{ padding: '32px 0 44px' }}>
      <div className="container">
        {/* HEADER BAR */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '12px',
            marginBottom: '20px',
          }}
        >
          <div>
            <span className="pill-badge pill-cyan" style={{ marginBottom: '6px' }}>
              💬 СООБЩЕСТВО И УЧЕБНЫЕ ГРУППЫ LUMINAEDU
            </span>
            <h1 className="h2-section">Общие каналы и групповые чаты</h1>
          </div>

          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            {canModerate && (
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => setCreateGroupOpen(true)}
              >
                + Создать учебную группу
              </button>
            )}
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={openAuthModal}
            >
              Вы в чате как: {user.name.split(' ')[0]} (Сменить роль)
            </button>
          </div>
        </div>

        {/* 3-COLUMN MESSENGER SHELL */}
        <div className="chat-shell">
          {/* LEFT: CHANNELS & GROUPS */}
          <aside className="chat-panel" style={{ padding: '16px' }}>
            <input
              type="search"
              className="form-control"
              placeholder="Поиск канала или группы..."
              value={roomSearch}
              onChange={(e) => setRoomSearch(e.target.value)}
              style={{ padding: '9px 13px', fontSize: '13.5px', marginBottom: '14px' }}
            />

            <div
              style={{
                fontSize: '11.5px',
                fontWeight: 800,
                textTransform: 'uppercase',
                color: 'var(--text-muted)',
                letterSpacing: '0.05em',
                marginBottom: '8px',
              }}
            >
              Общие каналы ({generalRooms.length})
            </div>

            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '6px',
                marginBottom: '18px',
              }}
            >
              {generalRooms.map((room) => {
                const isSelected = activeRoom?.id === room.id;
                const count = messages.filter((m) => m.roomId === room.id).length;
                return (
                  <button
                    key={room.id}
                    type="button"
                    onClick={() => setActiveRoomId(room.id)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '8px',
                      padding: '10px 12px',
                      borderRadius: '12px',
                      cursor: 'pointer',
                      textAlign: 'left',
                      background: isSelected
                        ? 'rgba(99, 102, 241, 0.16)'
                        : 'transparent',
                      border: isSelected
                        ? '1px solid var(--border-strong)'
                        : '1px solid transparent',
                      color: 'var(--text-primary)',
                    }}
                  >
                    <span
                      style={{
                        fontSize: '13.5px',
                        fontWeight: isSelected ? 700 : 500,
                      }}
                    >
                      {room.icon} {room.name}
                    </span>
                    <span
                      style={{
                        fontSize: '11.5px',
                        color: 'var(--text-muted)',
                        fontWeight: 700,
                      }}
                    >
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>

            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '8px',
              }}
            >
              <span
                style={{
                  fontSize: '11.5px',
                  fontWeight: 800,
                  textTransform: 'uppercase',
                  color: 'var(--text-muted)',
                  letterSpacing: '0.05em',
                }}
              >
                Учебные группы ({groupRooms.length})
              </span>
              {canModerate && (
                <button
                  type="button"
                  onClick={() => setCreateGroupOpen(true)}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: 'var(--primary)',
                    fontWeight: 800,
                    fontSize: '13px',
                    cursor: 'pointer',
                  }}
                >
                  + Новая
                </button>
              )}
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '7px' }}>
              {groupRooms.map((room) => {
                const isSelected = activeRoom?.id === room.id;
                const joined =
                  room.memberIds.includes(user.id) ||
                  user.groupIds.includes(room.id);
                return (
                  <button
                    key={room.id}
                    type="button"
                    onClick={() => setActiveRoomId(room.id)}
                    style={{
                      padding: '10px 12px',
                      borderRadius: '12px',
                      cursor: 'pointer',
                      textAlign: 'left',
                      background: isSelected
                        ? 'rgba(99, 102, 241, 0.16)'
                        : 'var(--surface-card-inner)',
                      border: isSelected
                        ? '1px solid var(--border-strong)'
                        : '1px solid var(--border)',
                      color: 'var(--text-primary)',
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        gap: '6px',
                      }}
                    >
                      <span style={{ fontSize: '13.5px', fontWeight: 700 }}>
                        {room.icon} {room.name}
                      </span>
                    </div>
                    <div
                      style={{
                        fontSize: '11.5px',
                        marginTop: '3px',
                        color: joined ? 'var(--emerald)' : 'var(--text-muted)',
                        fontWeight: 600,
                      }}
                    >
                      {joined ? '✓ Вы участник группы' : 'Открытая группа • Вступить'}
                    </div>
                  </button>
                );
              })}
            </div>
          </aside>

          {/* CENTER: ACTIVE ROOM MESSAGES & COMPOSER */}
          <section className="chat-panel">
            {activeRoom && (
              <>
                {/* ROOM TOP HEADER */}
                <div
                  style={{
                    padding: '16px 20px',
                    borderBottom: '1px solid var(--border)',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    flexWrap: 'wrap',
                    gap: '10px',
                  }}
                >
                  <div>
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        flexWrap: 'wrap',
                      }}
                    >
                      <span style={{ fontSize: '18px', fontWeight: 800 }}>
                        {activeRoom.icon} {activeRoom.name}
                      </span>
                      <span
                        className={`pill-badge ${
                          activeRoom.type === 'group'
                            ? 'pill-primary'
                            : 'pill-cyan'
                        }`}
                        style={{ fontSize: '10.5px', padding: '3px 9px' }}
                      >
                        {activeRoom.type === 'group'
                          ? 'Групповой поток'
                          : 'Общий канал'}
                      </span>
                    </div>
                    <div
                      style={{
                        fontSize: '12.5px',
                        color: 'var(--text-secondary)',
                      }}
                    >
                      {activeRoom.description}
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                    {activeRoom.type === 'group' && (
                      <button
                        type="button"
                        className={
                          isMemberOfActiveGroup
                            ? 'btn btn-secondary btn-sm'
                            : 'btn btn-primary btn-sm'
                        }
                        onClick={() =>
                          handleToggleGroupMembership(
                            activeRoom,
                            !isMemberOfActiveGroup
                          )
                        }
                      >
                        {isMemberOfActiveGroup
                          ? 'Выйти из группы'
                          : '+ Вступить в группу'}
                      </button>
                    )}

                    {canModerate && (
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => {
                          setPinDraft(activeRoom.pinnedNotice || '');
                          setEditingPin((v) => !v);
                        }}
                      >
                        📌 Закреп
                      </button>
                    )}
                  </div>
                </div>

                {/* PINNED NOTICE */}
                {editingPin && canModerate ? (
                  <div
                    style={{
                      padding: '12px 20px',
                      background: 'var(--surface-card-inner)',
                      borderBottom: '1px solid var(--border)',
                      display: 'flex',
                      gap: '8px',
                    }}
                  >
                    <input
                      type="text"
                      className="form-control"
                      value={pinDraft}
                      onChange={(e) => setPinDraft(e.target.value)}
                      placeholder="Текст закреплённого объявления комнаты..."
                      style={{ padding: '8px 12px', fontSize: '13.5px' }}
                    />
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      onClick={handleSavePin}
                    >
                      Сохранить
                    </button>
                  </div>
                ) : (
                  activeRoom.pinnedNotice && (
                    <div
                      style={{
                        padding: '10px 20px',
                        background: 'rgba(99, 102, 241, 0.1)',
                        borderBottom: '1px solid var(--border)',
                        fontSize: '13px',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                      }}
                    >
                      <span>📌</span>
                      <span>{activeRoom.pinnedNotice}</span>
                    </div>
                  )
                )}

                {/* MESSAGES LIST */}
                <div className="chat-messages-scroll">
                  {roomMessages.length === 0 ? (
                    <div
                      style={{
                        textAlign: 'center',
                        padding: '48px 20px',
                        color: 'var(--text-secondary)',
                        fontSize: '14px',
                      }}
                    >
                      В этой комнате пока нет сообщений. Начните обсуждение первым!
                    </div>
                  ) : (
                    roomMessages.map((msg) => {
                      const isMine = msg.authorId === user.id;
                      const canDelete = isMine || canModerate;
                      const timeStr = new Date(msg.createdAt).toLocaleTimeString(
                        'ru-RU',
                        { hour: '2-digit', minute: '2-digit' }
                      );

                      return (
                        <div
                          key={msg.id}
                          className={`chat-bubble ${isMine ? 'is-mine' : ''} ${
                            msg.isAnnouncement ? 'is-announcement' : ''
                          }`}
                        >
                          {msg.isAnnouncement && (
                            <div
                              style={{
                                fontSize: '11px',
                                fontWeight: 800,
                                color: 'var(--amber)',
                                textTransform: 'uppercase',
                                marginBottom: '6px',
                              }}
                            >
                              📢 Официальное объявление потока
                            </div>
                          )}

                          {msg.replyToAuthor && (
                            <div
                              style={{
                                padding: '6px 10px',
                                borderLeft: '3px solid var(--primary)',
                                background: 'rgba(148,163,184,0.08)',
                                borderRadius: '6px',
                                fontSize: '12px',
                                color: 'var(--text-secondary)',
                                marginBottom: '8px',
                              }}
                            >
                              Ответ <strong>{msg.replyToAuthor}</strong>:{' '}
                              {msg.replyToPreview}
                            </div>
                          )}

                          <div
                            style={{
                              display: 'flex',
                              justifyContent: 'space-between',
                              alignItems: 'flex-start',
                              gap: '10px',
                              marginBottom: '8px',
                            }}
                          >
                            <div
                              style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '10px',
                              }}
                            >
                              <UserAvatar
                                name={msg.authorName}
                                customization={msg.authorCustomization}
                                shopItems={shopItems}
                                size={38}
                              />
                              <div>
                                <div
                                  style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '7px',
                                    flexWrap: 'wrap',
                                  }}
                                >
                                  <CustomizedName
                                    name={msg.authorName}
                                    customization={msg.authorCustomization}
                                    shopItems={shopItems}
                                    style={{ fontSize: '14px' }}
                                  />
                                  <RoleBadge role={msg.authorRole} />
                                  <span
                                    style={{
                                      fontSize: '11.5px',
                                      color: 'var(--emerald)',
                                      fontWeight: 700,
                                    }}
                                  >
                                    Ур. {msg.authorLevel}
                                  </span>
                                </div>
                                <div
                                  style={{
                                    fontSize: '11px',
                                    color: 'var(--text-muted)',
                                  }}
                                >
                                  {getCustomTitle(
                                    msg.authorCustomization,
                                    shopItems
                                  )}{' '}
                                  • {timeStr}
                                </div>
                              </div>
                            </div>

                            <div style={{ display: 'flex', gap: '6px' }}>
                              <button
                                type="button"
                                onClick={() => setReplyTarget(msg)}
                                style={{
                                  background: 'none',
                                  border: 'none',
                                  color: 'var(--text-secondary)',
                                  fontSize: '12px',
                                  cursor: 'pointer',
                                }}
                                title="Ответить"
                              >
                                ↩ Ответить
                              </button>
                              {canDelete && (
                                <button
                                  type="button"
                                  onClick={() => handleDeleteMessage(msg.id)}
                                  style={{
                                    background: 'none',
                                    border: 'none',
                                    color: 'var(--danger)',
                                    fontSize: '12px',
                                    cursor: 'pointer',
                                  }}
                                  title="Удалить сообщение"
                                >
                                  ✕
                                </button>
                              )}
                            </div>
                          </div>

                          {msg.text && (
                            <p
                              style={{
                                fontSize: '14.5px',
                                lineHeight: 1.55,
                                whiteSpace: 'pre-wrap',
                                marginBottom: msg.codeBlock ? '10px' : '8px',
                              }}
                            >
                              {msg.text}
                            </p>
                          )}

                          {msg.codeBlock && (
                            <pre
                              style={{
                                padding: '12px 14px',
                                borderRadius: '11px',
                                background: '#090d16',
                                color: '#a5f3fc',
                                border: '1px solid var(--border)',
                                fontSize: '12.5px',
                                overflowX: 'auto',
                                marginBottom: '10px',
                              }}
                            >
                              <code>{msg.codeBlock}</code>
                            </pre>
                          )}

                          {/* REACTIONS BAR */}
                          <div
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: '6px',
                              flexWrap: 'wrap',
                            }}
                          >
                            {REACTION_EMOJIS.map((emoji) => {
                              const reactors = msg.reactions?.[emoji] ?? [];
                              const iReacted = reactors.includes(user.id);
                              return (
                                <button
                                  key={emoji}
                                  type="button"
                                  onClick={() =>
                                    handleToggleReaction(msg.id, emoji)
                                  }
                                  style={{
                                    padding: '3px 8px',
                                    borderRadius: '999px',
                                    fontSize: '12px',
                                    cursor: 'pointer',
                                    background: iReacted
                                      ? 'rgba(99, 102, 241, 0.22)'
                                      : 'rgba(148, 163, 184, 0.1)',
                                    border: iReacted
                                      ? '1px solid var(--primary)'
                                      : '1px solid transparent',
                                    color: 'var(--text-primary)',
                                  }}
                                >
                                  {emoji}{' '}
                                  {reactors.length > 0 ? reactors.length : ''}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })
                  )}
                  <div ref={messagesEndRef} />
                </div>

                {/* MESSAGE COMPOSER */}
                <form
                  onSubmit={handleSendMessage}
                  style={{
                    padding: '14px 18px',
                    borderTop: '1px solid var(--border)',
                    background: 'var(--surface-card-inner)',
                  }}
                >
                  {replyTarget && (
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        padding: '6px 10px',
                        borderRadius: '8px',
                        background: 'rgba(99, 102, 241, 0.12)',
                        fontSize: '12px',
                        marginBottom: '8px',
                      }}
                    >
                      <span>
                        Ответ <strong>{replyTarget.authorName}</strong>:{' '}
                        {replyTarget.text.slice(0, 60)}
                      </span>
                      <button
                        type="button"
                        onClick={() => setReplyTarget(null)}
                        style={{
                          background: 'none',
                          border: 'none',
                          color: 'var(--text-secondary)',
                          cursor: 'pointer',
                        }}
                      >
                        ✕
                      </button>
                    </div>
                  )}

                  {showCodeBox && (
                    <textarea
                      className="form-control"
                      rows={3}
                      value={codeBlock}
                      onChange={(e) => setCodeBlock(e.target.value)}
                      placeholder="Вставьте фрагмент кода (CSS / JS / TS / Python)..."
                      style={{
                        fontFamily: 'monospace',
                        fontSize: '13px',
                        marginBottom: '8px',
                      }}
                    />
                  )}

                  <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                    <input
                      type="text"
                      className="form-control"
                      value={text}
                      onChange={(e) => setText(e.target.value)}
                      placeholder={
                        activeRoom.type === 'group' && !isMemberOfActiveGroup
                          ? `Напишите сообщение, чтобы вступить в «${activeRoom.name}»...`
                          : `Написать в «${activeRoom.name}»...`
                      }
                    />
                    <button
                      type="button"
                      className={
                        showCodeBox
                          ? 'btn btn-primary btn-sm'
                          : 'btn btn-secondary btn-sm'
                      }
                      onClick={() => setShowCodeBox((v) => !v)}
                      title="Прикрепить фрагмент кода"
                    >
                      {'</>'}
                    </button>
                    <button
                      type="submit"
                      className="btn btn-primary btn-sm"
                      disabled={sending || (!text.trim() && !codeBlock.trim())}
                    >
                      {sending ? '...' : 'Отправить →'}
                    </button>
                  </div>

                  {canModerate && (
                    <label
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '6px',
                        fontSize: '12px',
                        color: 'var(--amber)',
                        fontWeight: 600,
                        marginTop: '8px',
                        cursor: 'pointer',
                      }}
                    >
                      <input
                        type="checkbox"
                        checked={isAnnouncement}
                        onChange={(e) => setIsAnnouncement(e.target.checked)}
                      />
                      Выделить как официальное объявление ментора/админа
                    </label>
                  )}
                </form>
              </>
            )}
          </section>

          {/* RIGHT: PARTICIPANTS & GROUP DETAILS */}
          <aside
            className="chat-panel chat-members-col"
            style={{ padding: '16px' }}
          >
            {linkedCourse && (
              <div
                style={{
                  padding: '14px',
                  borderRadius: '14px',
                  background: linkedCourse.gradient,
                  color: '#fff',
                  marginBottom: '16px',
                }}
              >
                <div
                  style={{
                    fontSize: '11px',
                    fontWeight: 700,
                    textTransform: 'uppercase',
                    opacity: 0.9,
                  }}
                >
                  Курс учебной группы
                </div>
                <div
                  style={{
                    fontSize: '15px',
                    fontWeight: 800,
                    margin: '4px 0 10px',
                  }}
                >
                  {linkedCourse.title}
                </div>
                <Link
                  href={`/courses/${linkedCourse.slug}`}
                  className="btn btn-white btn-sm"
                  style={{ width: '100%', padding: '7px 12px', fontSize: '12.5px' }}
                >
                  Открыть уроки курса →
                </Link>
              </div>
            )}

            <div
              style={{
                fontSize: '12px',
                fontWeight: 800,
                textTransform: 'uppercase',
                color: 'var(--text-muted)',
                marginBottom: '12px',
              }}
            >
              Участники ({activeMembers.length})
            </div>

            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '10px',
                overflowY: 'auto',
              }}
            >
              {activeMembers.map((m) => (
                <div
                  key={m.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px',
                    padding: '8px 10px',
                    borderRadius: '12px',
                    background: 'var(--surface-card-inner)',
                    border: '1px solid var(--border)',
                  }}
                >
                  <UserAvatar
                    name={m.name}
                    customization={m.customization}
                    shopItems={shopItems}
                    size={34}
                  />
                  <div style={{ minWidth: 0 }}>
                    <CustomizedName
                      name={m.name}
                      customization={m.customization}
                      shopItems={shopItems}
                      style={{ fontSize: '13px' }}
                    />
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '5px',
                        marginTop: '2px',
                      }}
                    >
                      <RoleBadge role={m.role} />
                      <span
                        style={{
                          fontSize: '11px',
                          color: 'var(--text-secondary)',
                        }}
                      >
                        Ур. {m.level}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </aside>
        </div>
      </div>

      {/* CREATE NEW GROUP MODAL (MENTOR / ADMIN) */}
      {createGroupOpen && (
        <div
          className="modal-backdrop"
          onClick={() => setCreateGroupOpen(false)}
          role="dialog"
          aria-modal="true"
        >
          <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '16px',
              }}
            >
              <h3 style={{ fontSize: '21px', fontWeight: 800 }}>
                🎓 Создать новую учебную группу
              </h3>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setCreateGroupOpen(false)}
              >
                ✕
              </button>
            </div>

            <form
              onSubmit={handleCreateGroup}
              style={{ display: 'flex', flexDirection: 'column', gap: '13px' }}
            >
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: '90px 1fr',
                  gap: '10px',
                }}
              >
                <div className="form-group">
                  <label className="form-label">Иконка</label>
                  <input
                    type="text"
                    className="form-control"
                    value={newGroupIcon}
                    onChange={(e) => setNewGroupIcon(e.target.value)}
                    maxLength={4}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Название группы потока</label>
                  <input
                    type="text"
                    className="form-control"
                    required
                    value={newGroupName}
                    onChange={(e) => setNewGroupName(e.target.value)}
                    placeholder="Группа TS-30 • React & TypeScript"
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Привязать к курсу (опционально)</label>
                <select
                  className="form-control"
                  value={newGroupCourse}
                  onChange={(e) => setNewGroupCourse(e.target.value)}
                >
                  <option value="">Без привязки к конкретному курсу</option>
                  {courses.map((c) => (
                    <option key={c.slug} value={c.slug}>
                      {c.title}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Описание группы</label>
                <input
                  type="text"
                  className="form-control"
                  value={newGroupDesc}
                  onChange={(e) => setNewGroupDesc(e.target.value)}
                  placeholder="Расписание код-ревью, обсуждение архитектуры и практики"
                />
              </div>

              <div className="form-group">
                <label className="form-label">Закреплённое сообщение</label>
                <input
                  type="text"
                  className="form-control"
                  value={newGroupPin}
                  onChange={(e) => setNewGroupPin(e.target.value)}
                  placeholder="📅 Встречи потока каждый вторник и пятницу в 19:30"
                />
              </div>

              <button type="submit" className="btn btn-primary">
                Создать групповой чат
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default function ChatPage() {
  return (
    <Suspense
      fallback={
        <div className="container" style={{ padding: '60px 0' }}>
          Загрузка чатов и учебных групп...
        </div>
      }
    >
      <ChatMessengerInner />
    </Suspense>
  );
}
