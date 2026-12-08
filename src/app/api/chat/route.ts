import { NextResponse } from 'next/server';
import {
  getPlatformState,
  grantRewardsToUser,
  updatePlatformState,
} from '@/lib/platform-store';
import {
  calculateLevelInfo,
  ChatMessage,
  ChatRoom,
  sanitizeUser,
} from '@/lib/platform-types';

export async function GET(request: Request) {
  const state = await getPlatformState();
  const { searchParams } = new URL(request.url);
  const roomId = searchParams.get('roomId');

  const userMap = new Map(state.users.map((u) => [u.id, u]));

  const enrichMessage = (m: ChatMessage): ChatMessage => {
    const liveAuthor = userMap.get(m.authorId);
    if (!liveAuthor) return m;
    return {
      ...m,
      authorName: liveAuthor.name,
      authorRole: liveAuthor.role,
      authorLevel: calculateLevelInfo(liveAuthor.xp).level,
      authorCustomization: liveAuthor.customization,
    };
  };

  const messages = (
    roomId
      ? state.chatMessages.filter((m) => m.roomId === roomId)
      : state.chatMessages
  ).map(enrichMessage);

  const membersByRoom: Record<
    string,
    {
      id: string;
      name: string;
      role: string;
      level: number;
      customization: ChatMessage['authorCustomization'];
    }[]
  > = {};

  for (const room of state.chatRooms) {
    const relevantUsers =
      room.type === 'general'
        ? state.users
        : state.users.filter(
            (u) => room.memberIds.includes(u.id) || u.groupIds.includes(room.id)
          );
    membersByRoom[room.id] = relevantUsers.map((u) => ({
      id: u.id,
      name: u.name,
      role: u.role,
      level: calculateLevelInfo(u.xp).level,
      customization: u.customization,
    }));
  }

  return NextResponse.json({
    ok: true,
    rooms: state.chatRooms,
    messages,
    membersByRoom,
  });
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const action = String(body.action ?? '');
    const userId = String(body.userId ?? '');

    if (action === 'send_message') {
      const roomId = String(body.roomId ?? 'general');
      const text = String(body.text ?? '').trim();
      const codeBlock = body.codeBlock
        ? String(body.codeBlock).trim()
        : undefined;
      const replyToId = body.replyToId ? String(body.replyToId) : undefined;
      const isAnnouncement = Boolean(body.isAnnouncement);

      if (!text && !codeBlock) {
        return NextResponse.json(
          { ok: false, error: 'Введите текст сообщения или код.' },
          { status: 400 }
        );
      }

      const { result } = await updatePlatformState((s) => {
        const author = s.users.find((u) => u.id === userId);
        const room = s.chatRooms.find((r) => r.id === roomId);
        if (!author || !room) {
          return { error: 'Комната или пользователь не найден.' };
        }

        if (room.type === 'group') {
          if (!room.memberIds.includes(author.id)) {
            room.memberIds.push(author.id);
          }
          if (!author.groupIds.includes(room.id)) {
            author.groupIds.push(room.id);
          }
        }

        const replyMsg = replyToId
          ? s.chatMessages.find((m) => m.id === replyToId)
          : undefined;

        const msg: ChatMessage = {
          id: `msg-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          roomId: room.id,
          authorId: author.id,
          authorName: author.name,
          authorRole: author.role,
          authorLevel: calculateLevelInfo(author.xp).level,
          authorCustomization: { ...author.customization },
          text: text.slice(0, 1500),
          codeBlock: codeBlock ? codeBlock.slice(0, 2000) : undefined,
          replyToId: replyMsg?.id,
          replyToAuthor: replyMsg?.authorName,
          replyToPreview: replyMsg?.text.slice(0, 80),
          isAnnouncement:
            isAnnouncement &&
            (author.role === 'mentor' || author.role === 'admin'),
          reactions: {},
          createdAt: new Date().toISOString(),
        };

        s.chatMessages.push(msg);

        let rewardedDaily = false;
        if (!author.completedDaily.includes('daily-chat-hello')) {
          author.completedDaily.push('daily-chat-hello');
          grantRewardsToUser(author, 80, 30);
          rewardedDaily = true;
        }

        return { message: msg, user: author, rewardedDaily };
      });

      if ('error' in result) {
        return NextResponse.json(
          { ok: false, error: result.error },
          { status: 404 }
        );
      }

      return NextResponse.json({
        ok: true,
        message: result.message,
        user: sanitizeUser(result.user),
        rewardedDaily: result.rewardedDaily,
      });
    }

    if (action === 'toggle_reaction') {
      const messageId = String(body.messageId ?? '');
      const emoji = String(body.emoji ?? '🔥');

      const { result } = await updatePlatformState((s) => {
        const msg = s.chatMessages.find((m) => m.id === messageId);
        if (!msg) return { error: 'Сообщение не найдено.' };
        const list = msg.reactions[emoji] ?? [];
        if (list.includes(userId)) {
          msg.reactions[emoji] = list.filter((id) => id !== userId);
          if (msg.reactions[emoji].length === 0) {
            delete msg.reactions[emoji];
          }
        } else {
          msg.reactions[emoji] = [...list, userId];
        }
        return { message: msg };
      });

      if ('error' in result) {
        return NextResponse.json(
          { ok: false, error: result.error },
          { status: 404 }
        );
      }

      return NextResponse.json({ ok: true, message: result.message });
    }

    if (action === 'join_group' || action === 'leave_group') {
      const roomId = String(body.roomId ?? '');
      const { state, result } = await updatePlatformState((s) => {
        const user = s.users.find((u) => u.id === userId);
        const room = s.chatRooms.find((r) => r.id === roomId);
        if (!user || !room || room.type !== 'group') {
          return { error: 'Учебная группа не найдена.' };
        }
        if (action === 'join_group') {
          if (!room.memberIds.includes(user.id)) room.memberIds.push(user.id);
          if (!user.groupIds.includes(room.id)) user.groupIds.push(room.id);
        } else {
          room.memberIds = room.memberIds.filter((id) => id !== user.id);
          user.groupIds = user.groupIds.filter((id) => id !== room.id);
        }
        return { user, room };
      });

      if ('error' in result) {
        return NextResponse.json(
          { ok: false, error: result.error },
          { status: 400 }
        );
      }

      return NextResponse.json({
        ok: true,
        user: sanitizeUser(result.user),
        rooms: state.chatRooms,
      });
    }

    if (action === 'create_group') {
      const name = String(body.name ?? '').trim();
      const icon = String(body.icon ?? '🎓').trim() || '🎓';
      const description = String(body.description ?? '').trim();
      const courseSlug = body.courseSlug ? String(body.courseSlug) : undefined;
      const pinnedNotice = body.pinnedNotice
        ? String(body.pinnedNotice).trim()
        : undefined;

      if (name.length < 3) {
        return NextResponse.json(
          { ok: false, error: 'Название группы должно быть не короче 3 символов.' },
          { status: 400 }
        );
      }

      const { state, result } = await updatePlatformState((s) => {
        const actor = s.users.find((u) => u.id === userId);
        if (!actor || (actor.role !== 'mentor' && actor.role !== 'admin')) {
          return {
            error: 'Создавать учебные группы могут только Менторы и Администраторы.',
          };
        }

        const slug = `group-${Date.now().toString(36)}`;
        const newRoom: ChatRoom = {
          id: slug,
          type: 'group',
          name,
          slug,
          icon,
          description:
            description || `Учебная группа под руководством ${actor.name}`,
          courseSlug,
          mentorId: actor.id,
          mentorName: actor.name,
          pinnedNotice:
            pinnedNotice || `Группа создана (${actor.name}). Добро пожаловать на поток!`,
          memberIds: [actor.id],
          createdAt: new Date().toISOString(),
        };

        s.chatRooms.push(newRoom);
        if (!actor.groupIds.includes(newRoom.id)) {
          actor.groupIds.push(newRoom.id);
        }

        s.chatMessages.push({
          id: `msg-${Date.now()}`,
          roomId: newRoom.id,
          authorId: actor.id,
          authorName: actor.name,
          authorRole: actor.role,
          authorLevel: calculateLevelInfo(actor.xp).level,
          authorCustomization: { ...actor.customization },
          text: `Приветствую участников новой группы «${name}»! Здесь мы будем разбирать практику, код-ревью и отвечать на вопросы потока.`,
          isAnnouncement: true,
          reactions: { '🚀': [actor.id] },
          createdAt: new Date().toISOString(),
        });

        return { room: newRoom, actor };
      });

      if ('error' in result) {
        return NextResponse.json(
          { ok: false, error: result.error },
          { status: 403 }
        );
      }

      return NextResponse.json({
        ok: true,
        room: result.room,
        rooms: state.chatRooms,
        user: sanitizeUser(result.actor),
      });
    }

    if (action === 'pin_notice') {
      const roomId = String(body.roomId ?? '');
      const pinnedNotice = String(body.pinnedNotice ?? '').trim();

      const { state, result } = await updatePlatformState((s) => {
        const actor = s.users.find((u) => u.id === userId);
        const room = s.chatRooms.find((r) => r.id === roomId);
        if (!actor || (actor.role !== 'mentor' && actor.role !== 'admin')) {
          return { error: 'Недостаточно прав для закрепления объявления.' };
        }
        if (!room) return { error: 'Комната не найдена.' };
        room.pinnedNotice = pinnedNotice;
        return { room };
      });

      if ('error' in result) {
        return NextResponse.json(
          { ok: false, error: result.error },
          { status: 403 }
        );
      }

      return NextResponse.json({ ok: true, rooms: state.chatRooms });
    }

    if (action === 'delete_message') {
      const messageId = String(body.messageId ?? '');
      const { result } = await updatePlatformState((s) => {
        const actor = s.users.find((u) => u.id === userId);
        const idx = s.chatMessages.findIndex((m) => m.id === messageId);
        if (!actor || idx === -1) return { error: 'Сообщение не найдено.' };
        const msg = s.chatMessages[idx];
        const canDelete =
          msg.authorId === actor.id ||
          actor.role === 'admin' ||
          actor.role === 'mentor';
        if (!canDelete) {
          return { error: 'Нет прав на удаление чужого сообщения.' };
        }
        s.chatMessages.splice(idx, 1);
        return { deletedId: messageId };
      });

      if ('error' in result) {
        return NextResponse.json(
          { ok: false, error: result.error },
          { status: 403 }
        );
      }

      return NextResponse.json({ ok: true, deletedId: result.deletedId });
    }

    return NextResponse.json(
      { ok: false, error: 'Неизвестное действие чата.' },
      { status: 400 }
    );
  } catch (err) {
    console.error('[API /api/chat] Error:', err);
    return NextResponse.json(
      { ok: false, error: 'Ошибка сервера чатов.' },
      { status: 500 }
    );
  }
}
