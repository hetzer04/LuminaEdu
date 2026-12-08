import { Course, Mentor, QuizQuestion, TrajectoryModule } from './data';

export type UserRole = 'student' | 'mentor' | 'admin';

export type ShopCategory = 'frame' | 'banner' | 'title' | 'nameColor' | 'avatar';
export type ItemRarity = 'common' | 'rare' | 'epic' | 'legendary';

export interface ShopItem {
  id: string;
  category: ShopCategory;
  name: string;
  description: string;
  price: number;
  rarity: ItemRarity;
  previewValue: string; // CSS class, gradient, emoji, or title text
  minLevel?: number;
}

export interface UserCustomization {
  frameId: string;
  bannerId: string;
  titleId: string;
  nameColorId: string;
  avatarId: string;
}

export interface PlatformUser {
  id: string;
  email: string;
  password: string;
  name: string;
  role: UserRole;
  bio: string;
  xp: number;
  coins: number;
  streakDays: number;
  enrolledCourses: string[]; // course slugs
  completedLessons: string[]; // "<courseSlug>:<lessonId>"
  completedTrajectoryNodes: string[]; // "<trajectorySlug>:<nodeId>"
  completedQuizzes: string[]; // "<trajectorySlug>:<questionId>"
  completedDaily: string[];
  unlockedAchievements: string[];
  inventory: string[]; // ShopItem IDs
  customization: UserCustomization;
  groupIds: string[]; // ChatRoom IDs of type 'group'
  createdAt: string;
}

export type PublicUser = Omit<PlatformUser, 'password'>;

export interface CourseLesson {
  id: string;
  title: string;
  duration: string;
  xpReward: number;
  coinsReward: number;
  summary: string;
  codeSnippet?: string;
  checkQuestion: string;
  checkOptions: string[];
  checkCorrectIndex: number;
}

export interface ExtendedCourse extends Course {
  coinsReward: number;
  mentorId: string;
  mentorName: string;
  groupId: string;
  homeworkTitle: string;
  homeworkDescription: string;
  lessons: CourseLesson[];
}

export interface TrajectoryTrack {
  slug: string;
  title: string;
  subtitle: string;
  badge: string;
  gradient: string;
  category: string;
  totalXp: number;
  totalCoins: number;
  mentorName: string;
  modules: (TrajectoryModule & { coins: number })[];
  quiz: (QuizQuestion & { coinsReward: number })[];
}

export type SubmissionStatus = 'pending' | 'approved' | 'revision';

export interface HomeworkSubmission {
  id: string;
  studentId: string;
  studentName: string;
  targetType: 'course' | 'trajectory';
  targetSlug: string;
  targetTitle: string;
  content: string;
  repoUrl?: string;
  status: SubmissionStatus;
  mentorId?: string;
  mentorName?: string;
  mentorFeedback?: string;
  xpAwarded: number;
  coinsAwarded: number;
  createdAt: string;
  reviewedAt?: string;
}

export interface ChatRoom {
  id: string;
  type: 'general' | 'group';
  name: string;
  slug: string;
  icon: string;
  description: string;
  courseSlug?: string;
  mentorId?: string;
  mentorName?: string;
  pinnedNotice?: string;
  memberIds: string[]; // For 'general' rooms everyone has access; for 'group' tracks membership
  createdAt: string;
}

export interface ChatReactionMap {
  [emoji: string]: string[]; // emoji -> array of userIds
}

export interface ChatMessage {
  id: string;
  roomId: string;
  authorId: string;
  authorName: string;
  authorRole: UserRole;
  authorLevel: number;
  authorCustomization: UserCustomization;
  text: string;
  codeBlock?: string;
  replyToId?: string;
  replyToAuthor?: string;
  replyToPreview?: string;
  isAnnouncement?: boolean;
  reactions: ChatReactionMap;
  createdAt: string;
}

export interface DailyQuest {
  id: string;
  icon: string;
  title: string;
  description: string;
  xpReward: number;
  coinsReward: number;
  actionHref?: string;
}

export interface PlatformState {
  users: PlatformUser[];
  courses: ExtendedCourse[];
  trajectories: TrajectoryTrack[];
  mentors: Mentor[];
  shopItems: ShopItem[];
  submissions: HomeworkSubmission[];
  chatRooms: ChatRoom[];
  chatMessages: ChatMessage[];
}

export interface LevelInfo {
  level: number;
  currentXp: number;
  levelStartXp: number;
  nextLevelXp: number;
  progressPercent: number;
  rankTitle: string;
}

export function calculateLevelInfo(xp: number): LevelInfo {
  const safeXp = Math.max(0, Math.floor(xp));
  // 250 XP per level -> Lvl 1: 0..249, Lvl 7: 1500..1749
  const XP_STEP = 250;
  const level = Math.floor(safeXp / XP_STEP) + 1;
  const levelStartXp = (level - 1) * XP_STEP;
  const nextLevelXp = level * XP_STEP;
  const inLevelXp = safeXp - levelStartXp;
  const progressPercent = Math.min(
    100,
    Math.max(0, Math.round((inLevelXp / XP_STEP) * 100))
  );

  let rankTitle = 'Новичок цифрового мира';
  if (level >= 20) rankTitle = 'Грандмастер Lumina';
  else if (level >= 15) rankTitle = 'Ведущий Архитектор';
  else if (level >= 11) rankTitle = 'Senior Инженер';
  else if (level >= 7) rankTitle = 'Архитектор интерфейсов';
  else if (level >= 4) rankTitle = 'Практик веб-разработки';

  return {
    level,
    currentXp: safeXp,
    levelStartXp,
    nextLevelXp,
    progressPercent,
    rankTitle,
  };
}

export function sanitizeUser(user: PlatformUser): PublicUser {
  const { password: _password, ...rest } = user;
  return rest;
}
