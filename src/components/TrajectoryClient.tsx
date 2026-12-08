'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { TrajectoryModule } from '@/lib/data';
import { useApp } from './AppProvider';
import { ScrollReveal } from './ScrollReveal';
import { CustomizedName, RoleBadge, UserAvatar } from './UserAvatar';

type RichModule = TrajectoryModule & { coins: number };

export function TrajectoryClient() {
  const { user, trajectories, leaderboard, shopItems, awardXp } = useApp();

  const [selectedTrackSlug, setSelectedTrackSlug] =
    useState<string>('frontend-ui');
  const [activeModule, setActiveModule] = useState<RichModule | null>(null);

  const [questionIdx, setQuestionIdx] = useState<number>(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);

  const activeTrack = useMemo(
    () =>
      trajectories.find((t) => t.slug === selectedTrackSlug) ?? trajectories[0],
    [trajectories, selectedTrackSlug]
  );

  const isNodeCompleted = (modId: number) =>
    user.completedTrajectoryNodes.includes(`${activeTrack.slug}:${modId}`);

  const modules = useMemo(() => {
    return activeTrack.modules.map((mod) => {
      const isDone = user.completedTrajectoryNodes.includes(
        `${activeTrack.slug}:${mod.id}`
      );
      if (isDone) {
        return {
          ...mod,
          status: 'completed' as const,
          progress: 100,
          statusLabel: 'Пройдено ✓',
        };
      }
      const prevDone =
        mod.id === 1 ||
        user.completedTrajectoryNodes.includes(
          `${activeTrack.slug}:${mod.id - 1}`
        );
      if (prevDone && mod.status === 'locked') {
        return {
          ...mod,
          status: 'next' as const,
          statusLabel: 'Доступно к прохождению',
        };
      }
      return mod;
    });
  }, [activeTrack, user.completedTrajectoryNodes]);

  const overallProgress = useMemo(() => {
    if (!modules.length) return 0;
    const total = modules.reduce((acc, m) => acc + m.progress, 0);
    return Math.min(100, Math.round(total / modules.length));
  }, [modules]);

  const topRowModules = modules.filter((m) => m.row === 'top');
  const bottomRowModules = modules.filter((m) => m.row === 'bottom');

  const safeQIdx = questionIdx % Math.max(1, activeTrack.quiz.length);
  const currentQuestion = activeTrack.quiz[safeQIdx];
  const isCorrectSelection =
    currentQuestion && selectedOption === currentQuestion.correctKey;

  const handleSelectOption = async (key: string) => {
    if (!currentQuestion) return;
    setSelectedOption(key);
    const quizKey = `${activeTrack.slug}:${currentQuestion.id}`;
    if (
      key === currentQuestion.correctKey &&
      !user.completedQuizzes.includes(quizKey)
    ) {
      await awardXp(
        currentQuestion.xpReward,
        `Верный ответ в тесте «${activeTrack.title}»`,
        {
          coins: currentQuestion.coinsReward ?? 40,
          quizKey,
        }
      );
    }
  };

  const handleNextQuestion = () => {
    setQuestionIdx((i) => (i + 1) % activeTrack.quiz.length);
    setSelectedOption(null);
  };

  const handleCompleteModule = async (mod: RichModule) => {
    const nodeKey = `${activeTrack.slug}:${mod.id}`;
    if (user.completedTrajectoryNodes.includes(nodeKey)) return;
    await awardXp(
      mod.xp,
      `Модуль «${mod.title}» (${activeTrack.title}) завершён!`,
      {
        coins: mod.coins,
        trajectoryNode: nodeKey,
      }
    );
    setActiveModule({
      ...mod,
      status: 'completed',
      progress: 100,
      statusLabel: 'Пройдено ✓',
    });
  };

  const renderNode = (mod: RichModule) => {
    const badgeClass =
      mod.status === 'completed'
        ? 'pill-emerald'
        : mod.status === 'in_progress'
          ? 'pill-primary'
          : mod.status === 'next'
            ? 'pill-amber'
            : 'pill-secondary';

    const statusColor =
      mod.status === 'completed'
        ? 'var(--emerald)'
        : mod.status === 'in_progress'
          ? '#818cf8'
          : mod.status === 'next'
            ? 'var(--amber)'
            : 'var(--text-muted)';

    return (
      <button
        key={mod.id}
        type="button"
        className={`module-node status-${mod.status}`}
        onClick={() => setActiveModule(mod)}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '8px',
            marginBottom: '12px',
            flexWrap: 'wrap',
          }}
        >
          <span
            className={`pill-badge ${badgeClass}`}
            style={{ padding: '4px 10px', fontSize: '12px' }}
          >
            {mod.stepNumber}
          </span>
          <span
            style={{
              fontSize: '12px',
              fontWeight: 700,
              color: statusColor,
            }}
          >
            +{mod.xp} XP •{' '}
            <span style={{ color: 'var(--amber)' }}>+{mod.coins} 🪙</span>
          </span>
        </div>

        <div
          style={{
            fontSize: '17px',
            fontWeight: 700,
            color: 'var(--text-primary)',
            marginBottom: '10px',
          }}
        >
          {mod.title}
        </div>

        <div
          style={{
            fontSize: '12.5px',
            fontWeight: 600,
            color: statusColor,
          }}
        >
          {mod.statusLabel}
        </div>
      </button>
    );
  };

  return (
    <div style={{ padding: '44px 0 36px' }}>
      <div className="container">
        {/* PAGE HEADER & TRACK SWITCHER */}
        <ScrollReveal>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '12px',
              marginBottom: '14px',
            }}
          >
            <span className="pill-badge pill-primary">
              🗺 КАРЬЕРНЫЕ ТРАЕКТОРИИ И КАРТЫ НАВЫКОВ
            </span>
            <Link href="/shop" className="coin-pill">
              🪙 Ваш баланс: {user.coins} монет → Магазин кастомизации
            </Link>
          </div>

          <h1 className="h1-display" style={{ marginBottom: '12px' }}>
            {activeTrack.title}
          </h1>
          <p
            className="body-regular"
            style={{ maxWidth: '760px', marginBottom: '22px' }}
          >
            {activeTrack.subtitle}
          </p>

          {/* CAREER TRACK SELECTOR */}
          <div
            className="surface-card"
            style={{
              padding: '14px 18px',
              borderRadius: '18px',
              marginBottom: '28px',
              display: 'flex',
              flexWrap: 'wrap',
              gap: '10px',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
              {trajectories.map((track) => {
                const isSelected = track.slug === activeTrack.slug;
                return (
                  <button
                    key={track.slug}
                    type="button"
                    className={
                      isSelected
                        ? 'btn btn-primary btn-sm'
                        : 'btn btn-secondary btn-sm'
                    }
                    onClick={() => {
                      setSelectedTrackSlug(track.slug);
                      setQuestionIdx(0);
                      setSelectedOption(null);
                    }}
                  >
                    <span>{track.title}</span>
                    <span style={{ opacity: 0.85, fontSize: '12px' }}>
                      (+{track.totalCoins} 🪙)
                    </span>
                  </button>
                );
              })}
            </div>
            <div style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
              Куратор трека: <strong>{activeTrack.mentorName}</strong>
            </div>
          </div>
        </ScrollReveal>

        {/* INTERACTIVE SKILL MAP */}
        <ScrollReveal delayMs={80}>
          <section
            className="surface-card"
            style={{ padding: '32px', marginBottom: '36px' }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '20px',
                flexWrap: 'wrap',
                marginBottom: '28px',
              }}
            >
              <div style={{ fontSize: '16px', fontWeight: 700 }}>
                Прогресс траектории «{activeTrack.title}»: {overallProgress}%
              </div>
              <div style={{ flex: '1 1 260px' }}>
                <div className="xp-track">
                  <div
                    className="xp-fill xp-fill-emerald"
                    style={{ width: `${overallProgress}%` }}
                  />
                </div>
              </div>
              <span className="pill-badge pill-amber" style={{ textTransform: 'none' }}>
                Всего за трек: +{activeTrack.totalXp} XP • +{activeTrack.totalCoins}{' '}
                🪙
              </span>
            </div>

            <div className="trajectory-track-wrapper">
              <div className="trajectory-row-top">
                {topRowModules.map(renderNode)}
              </div>

              <div className="trajectory-line-bar" aria-hidden="true">
                <div
                  className="trajectory-line-bar-fill"
                  style={{ width: `${overallProgress}%` }}
                />
              </div>

              <div className="trajectory-row-bottom">
                {bottomRowModules.map(renderNode)}
              </div>
            </div>

            <div
              style={{
                marginTop: '26px',
                fontSize: '13px',
                color: 'var(--text-secondary)',
              }}
            >
              💡 Откройте любой модуль карты, изучите уроки и сдайте практику для
              получения опыта XP и монет 🪙.
            </div>
          </section>
        </ScrollReveal>

        {/* INTERACTIVE MINI-QUIZ */}
        {currentQuestion && (
          <ScrollReveal delayMs={120}>
            <section
              id="quiz"
              className="surface-card"
              style={{ padding: '32px', marginBottom: '36px' }}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: '12px',
                  marginBottom: '18px',
                }}
              >
                <span className="pill-badge pill-emerald">
                  🎯 МИНИ-ТЕСТ ТРАЕКТОРИИ • +{currentQuestion.xpReward} XP • +
                  {currentQuestion.coinsReward} 🪙
                </span>
                <span
                  style={{
                    fontSize: '13.5px',
                    fontWeight: 600,
                    color: 'var(--text-secondary)',
                  }}
                >
                  Вопрос {safeQIdx + 1} из {activeTrack.quiz.length}
                </span>
              </div>

              <h2
                style={{
                  fontSize: 'clamp(20px, 2.2vw, 25px)',
                  fontWeight: 700,
                  lineHeight: 1.35,
                  marginBottom: '24px',
                  maxWidth: '820px',
                }}
              >
                {currentQuestion.question}
              </h2>

              <div
                className="quiz-options-grid"
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
                  gap: '14px',
                  marginBottom: '24px',
                }}
              >
                {currentQuestion.options.map((opt) => {
                  const isSelected = selectedOption === opt.key;
                  const isOptionCorrect = opt.key === currentQuestion.correctKey;

                  let borderStyle = '1.5px solid var(--border)';
                  let bgStyle = 'var(--surface-card-inner)';
                  if (isSelected && isOptionCorrect) {
                    borderStyle = '1.5px solid var(--emerald)';
                    bgStyle = 'rgba(16, 185, 129, 0.1)';
                  } else if (isSelected && !isOptionCorrect) {
                    borderStyle = '1.5px solid var(--danger)';
                    bgStyle = 'rgba(239, 68, 68, 0.1)';
                  }

                  return (
                    <button
                      key={opt.key}
                      type="button"
                      onClick={() => handleSelectOption(opt.key)}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '12px',
                        padding: '16px 18px',
                        borderRadius: '14px',
                        background: bgStyle,
                        border: borderStyle,
                        color: 'var(--text-primary)',
                        cursor: 'pointer',
                        textAlign: 'left',
                        fontSize: '14.5px',
                        fontWeight: isSelected ? 700 : 500,
                        transition: 'all 0.2s ease',
                      }}
                    >
                      <span
                        style={{
                          width: '28px',
                          height: '28px',
                          borderRadius: '50%',
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: '12.5px',
                          fontWeight: 700,
                          flexShrink: 0,
                          background:
                            isSelected && isOptionCorrect
                              ? 'rgba(16, 185, 129, 0.22)'
                              : 'rgba(148, 163, 184, 0.15)',
                          color:
                            isSelected && isOptionCorrect
                              ? 'var(--emerald)'
                              : 'var(--text-secondary)',
                        }}
                      >
                        {opt.key}
                      </span>
                      <span>
                        {opt.text} {isSelected && isOptionCorrect ? '✓' : ''}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: '18px',
                }}
              >
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={handleNextQuestion}
                >
                  Следующий вопрос →
                </button>

                {selectedOption && (
                  <span
                    style={{
                      fontSize: '14px',
                      fontWeight: 600,
                      color: isCorrectSelection
                        ? 'var(--emerald)'
                        : 'var(--danger)',
                    }}
                  >
                    {isCorrectSelection
                      ? currentQuestion.explanation
                      : 'Не совсем так — попробуйте выбрать другой вариант!'}
                  </span>
                )}
              </div>
            </section>
          </ScrollReveal>
        )}

        {/* CUSTOMIZED LEADERBOARD */}
        <ScrollReveal delayMs={150}>
          <section className="surface-card" style={{ padding: '30px' }}>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: '12px',
                marginBottom: '18px',
              }}
            >
              <h2 style={{ fontSize: '20px', fontWeight: 800 }}>
                🏆 Рейтинг участников платформы
              </h2>
              <span style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
                Отображаются кастомные рамки, титулы и цветные никнеймы из Магазина
              </span>
            </div>

            <div
              className="leaderboard-grid"
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
                gap: '16px',
              }}
            >
              {leaderboard.slice(0, 6).map((entry) => (
                <div
                  key={entry.id}
                  style={{
                    padding: '18px',
                    borderRadius: '16px',
                    background: 'var(--surface-card-inner)',
                    border: entry.isCurrentUser
                      ? '1.5px solid var(--primary)'
                      : '1px solid var(--border)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '13px',
                  }}
                >
                  <UserAvatar
                    name={entry.name}
                    customization={entry.customization}
                    shopItems={shopItems}
                    size={48}
                  />
                  <div style={{ minWidth: 0, flex: 1 }}>
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px',
                        flexWrap: 'wrap',
                      }}
                    >
                      <span
                        style={{
                          fontWeight: 800,
                          fontSize: '13px',
                          color:
                            entry.rank === 1
                              ? 'var(--amber)'
                              : entry.rank === 2
                                ? 'var(--cyan)'
                                : '#818cf8',
                        }}
                      >
                        #{entry.rank}
                      </span>
                      <CustomizedName
                        name={entry.name}
                        customization={entry.customization}
                        shopItems={shopItems}
                        showTitle
                      />
                    </div>
                    <div
                      style={{
                        marginTop: '6px',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        flexWrap: 'wrap',
                        fontSize: '12px',
                        color: 'var(--text-secondary)',
                      }}
                    >
                      {entry.role && <RoleBadge role={entry.role} />}
                      <span>Ур. {entry.level ?? 7}</span>
                      <span style={{ color: 'var(--emerald)', fontWeight: 700 }}>
                        {entry.xp.toLocaleString('ru-RU')} XP
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </ScrollReveal>
      </div>

      {/* MODULE DETAILS MODAL */}
      {activeModule && (
        <div
          className="modal-backdrop"
          onClick={() => setActiveModule(null)}
          role="dialog"
          aria-modal="true"
        >
          <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'flex-start',
                gap: '12px',
                marginBottom: '14px',
              }}
            >
              <div>
                <span
                  className="pill-badge pill-primary"
                  style={{ marginBottom: '8px' }}
                >
                  Модуль {activeModule.stepNumber} • +{activeModule.xp} XP • +
                  {activeModule.coins} 🪙
                </span>
                <h3 style={{ fontSize: '22px', fontWeight: 800 }}>
                  {activeModule.title}
                </h3>
              </div>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setActiveModule(null)}
              >
                ✕
              </button>
            </div>

            <p
              style={{
                fontSize: '14.5px',
                color: 'var(--text-secondary)',
                marginBottom: '18px',
              }}
            >
              {activeModule.description}
            </p>

            <div style={{ marginBottom: '18px' }}>
              <div
                style={{
                  fontSize: '13.5px',
                  fontWeight: 700,
                  marginBottom: '8px',
                }}
              >
                Темы и уроки модуля:
              </div>
              <div
                style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}
              >
                {activeModule.lessons.map((lesson, i) => (
                  <div
                    key={i}
                    style={{
                      padding: '10px 14px',
                      borderRadius: '11px',
                      background: 'var(--surface-card-inner)',
                      border: '1px solid var(--border)',
                      fontSize: '13.5px',
                    }}
                  >
                    {i + 1}. {lesson}
                  </div>
                ))}
              </div>
            </div>

            <div
              style={{
                padding: '14px 16px',
                borderRadius: '14px',
                background: 'rgba(99, 102, 241, 0.1)',
                border: '1px solid var(--border-strong)',
                marginBottom: '20px',
                fontSize: '13.5px',
              }}
            >
              <strong>Практическое задание:</strong> {activeModule.practiceTask}
            </div>

            {isNodeCompleted(activeModule.id) ? (
              <div
                style={{
                  padding: '13px 16px',
                  borderRadius: '12px',
                  background: 'rgba(16, 185, 129, 0.14)',
                  color: 'var(--emerald)',
                  fontWeight: 700,
                  textAlign: 'center',
                }}
              >
                ✓ Модуль пройден (+{activeModule.xp} XP и +{activeModule.coins} 🪙
                получено)
              </div>
            ) : (
              <button
                type="button"
                className="btn btn-primary"
                style={{ width: '100%' }}
                onClick={() => handleCompleteModule(activeModule)}
              >
                Сдать практику и получить +{activeModule.xp} XP и +
                {activeModule.coins} 🪙
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
