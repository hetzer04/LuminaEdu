'use client';

import React, { useMemo, useState } from 'react';
import {
  INITIAL_TRAJECTORY_MODULES,
  QUIZ_QUESTIONS,
  TrajectoryModule,
} from '@/lib/data';
import { useApp } from './AppProvider';
import { ScrollReveal } from './ScrollReveal';

export function TrajectoryClient() {
  const { completedModules, leaderboard, awardXp } = useApp();

  // Modal state for trajectory node
  const [activeModule, setActiveModule] = useState<TrajectoryModule | null>(
    null
  );

  // Quiz state (starts on Question 2 index=1 to showcase the exact CSS transform question on first view, cycling through all 5)
  const [questionIdx, setQuestionIdx] = useState<number>(1);
  const [selectedOption, setSelectedOption] = useState<string | null>('B');
  const [answeredIds, setAnsweredIds] = useState<number[]>([]);

  const modules = useMemo(() => {
    return INITIAL_TRAJECTORY_MODULES.map((mod) => {
      const isDone = completedModules.includes(mod.id);
      if (isDone) {
        return {
          ...mod,
          status: 'completed' as const,
          progress: 100,
          statusLabel: 'Пройдено ✓',
        };
      }
      // If previous module is completed, unlock or set in_progress
      const prevDone = mod.id === 1 || completedModules.includes(mod.id - 1);
      if (prevDone && mod.status === 'locked') {
        return {
          ...mod,
          status: 'next' as const,
          statusLabel: 'Следующий этап',
        };
      }
      return mod;
    });
  }, [completedModules]);

  const overallProgress = useMemo(() => {
    // Default [1,2] completed + module 3 at 68% => (100 + 100 + 68 + 42) / 5 -> 62% on initial state
    const baseDone = modules.reduce((acc, m) => acc + m.progress, 0);
    const calc = Math.min(100, Math.round((baseDone + 42) / 5));
    return completedModules.length >= 5 ? 100 : calc;
  }, [modules, completedModules.length]);

  const topRowModules = modules.filter((m) => m.row === 'top');
  const bottomRowModules = modules.filter((m) => m.row === 'bottom');

  const currentQuestion = QUIZ_QUESTIONS[questionIdx];
  const isCorrectSelection =
    selectedOption === currentQuestion.correctKey;

  const handleSelectOption = (key: string) => {
    setSelectedOption(key);
    if (
      key === currentQuestion.correctKey &&
      !answeredIds.includes(currentQuestion.id)
    ) {
      setAnsweredIds((prev) => [...prev, currentQuestion.id]);
      awardXp(
        currentQuestion.xpReward,
        `Верный ответ в мини-тесте (Вопрос ${questionIdx + 1})`
      );
    }
  };

  const handleNextQuestion = () => {
    const nextIdx = (questionIdx + 1) % QUIZ_QUESTIONS.length;
    setQuestionIdx(nextIdx);
    setSelectedOption(null);
  };

  const handleCompleteModule = (mod: TrajectoryModule) => {
    if (completedModules.includes(mod.id)) return;
    awardXp(mod.xp, `Модуль «${mod.title}» успешно завершён!`, {
      moduleId: mod.id,
    });
    setActiveModule({
      ...mod,
      status: 'completed',
      progress: 100,
      statusLabel: 'Пройдено ✓',
    });
  };

  const renderNode = (mod: TrajectoryModule) => {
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
            gap: '10px',
            marginBottom: '12px',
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
              fontSize: '12.5px',
              fontWeight: 700,
              color: statusColor,
            }}
          >
            +{mod.xp} XP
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
        {/* PAGE HEADER */}
        <ScrollReveal>
          <span
            className="pill-badge pill-primary"
            style={{ marginBottom: '14px' }}
          >
            🗺 ИНТЕРАКТИВНАЯ КАРТА НАВЫКОВ
          </span>
          <h1 className="h1-display" style={{ marginBottom: '12px' }}>
            Траектория обучения Frontend &amp; UI
          </h1>
          <p
            className="body-regular"
            style={{ maxWidth: '720px', marginBottom: '30px' }}
          >
            Наглядная карта модулей с прогрессом прохождения, наградами XP и
            интерактивным тестом знаний.
          </p>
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
                Общий прогресс траектории: {overallProgress}%
              </div>
              <div style={{ flex: '1 1 260px' }}>
                <div className="xp-track">
                  <div
                    className="xp-fill xp-fill-emerald"
                    style={{ width: `${overallProgress}%` }}
                  />
                </div>
              </div>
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
              💡 Клик по любому узлу карты открывает модальное окно с программой
              модуля и практическими заданиями.
            </div>
          </section>
        </ScrollReveal>

        {/* INTERACTIVE MINI-QUIZ */}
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
                🎯 МИНИ-ТЕСТ • +{currentQuestion.xpReward} XP
              </span>
              <span
                style={{
                  fontSize: '13.5px',
                  fontWeight: 600,
                  color: 'var(--text-secondary)',
                }}
              >
                Вопрос {questionIdx + 1} из {QUIZ_QUESTIONS.length}
              </span>
            </div>

            <h2
              style={{
                fontSize: 'clamp(20px, 2.2vw, 26px)',
                fontWeight: 700,
                lineHeight: 1.35,
                marginBottom: '24px',
                maxWidth: '780px',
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
                const isOptionCorrect =
                  opt.key === currentQuestion.correctKey;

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
                      {opt.text}{' '}
                      {isSelected && isOptionCorrect ? '✓' : ''}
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

        {/* LEADERBOARD: TOP STUDENTS OF THE WEEK */}
        <ScrollReveal delayMs={150}>
          <section className="surface-card" style={{ padding: '30px' }}>
            <h2
              style={{
                fontSize: '20px',
                fontWeight: 700,
                marginBottom: '18px',
              }}
            >
              Топ студентов недели
            </h2>

            <div
              className="leaderboard-grid"
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
                gap: '16px',
              }}
            >
              {leaderboard.slice(0, 3).map((student) => {
                const titleColor =
                  student.rank === 1
                    ? 'var(--amber)'
                    : student.rank === 2
                      ? 'var(--cyan)'
                      : '#818cf8';

                return (
                  <div
                    key={student.id}
                    style={{
                      padding: '20px',
                      borderRadius: '16px',
                      background: 'var(--surface-card-inner)',
                      border: student.isCurrentUser
                        ? '1.5px solid var(--primary)'
                        : '1px solid var(--border)',
                    }}
                  >
                    <div
                      style={{
                        fontSize: '17px',
                        fontWeight: 800,
                        color: titleColor,
                        marginBottom: '6px',
                      }}
                    >
                      #{student.rank} {student.name}
                    </div>
                    <div
                      style={{
                        fontSize: '13.5px',
                        color: 'var(--text-secondary)',
                      }}
                    >
                      {student.xp.toLocaleString('ru-RU')} XP •{' '}
                      {student.streakDays} дней подряд
                    </div>
                  </div>
                );
              })}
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
                  Модуль {activeModule.stepNumber} • +{activeModule.xp} XP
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
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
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

            {completedModules.includes(activeModule.id) ? (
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
                ✓ Модуль пройден (+{activeModule.xp} XP получено)
              </div>
            ) : (
              <button
                type="button"
                className="btn btn-primary"
                style={{ width: '100%' }}
                onClick={() => handleCompleteModule(activeModule)}
              >
                Сдать практику и получить +{activeModule.xp} XP
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
