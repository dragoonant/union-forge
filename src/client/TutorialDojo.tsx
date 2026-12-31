import React from 'react';
import { DOJO_LESSONS } from '../tutorial/lessons';
import type { DojoLesson } from '../tutorial/lessons';

interface TutorialDojoProps {
  completedIds: string[];
  onStartLesson: (lesson: DojoLesson) => void;
  onBack: () => void;
}

export const TutorialDojo: React.FC<TutorialDojoProps> = ({
  completedIds,
  onStartLesson,
  onBack,
}) => {
  return (
    <div className="uf-screen-scroll" data-testid="tutorial-dojo-screen">
      <div className="uf-dojo-shell">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
          <button className="uf-btn" onClick={onBack}>← Back to Title</button>
          <span className="uf-release-badge">
            TUTORIAL DOJO · {completedIds.length}/{DOJO_LESSONS.length} COMPLETE
          </span>
        </div>

        <div>
          <h1 style={{ margin: 0, fontFamily: 'var(--uf-font-display)', fontSize: 'clamp(20px, 2.6vw, 30px)' }}>
            UNION ARENA TUTORIAL DOJO
          </h1>
          <p style={{ margin: '6px 0 0', color: '#94a3b8', fontSize: 13.5 }}>
            Master Bandai Union Arena in 6 bite-sized lessons running on the real 1:1 engine (progress saves separately and never overwrites your active match).
          </p>
        </div>

        <div className="uf-dojo-grid">
          {DOJO_LESSONS.map(lesson => {
            const done = completedIds.includes(lesson.id);
            return (
              <div
                key={lesson.id}
                className={`uf-lesson-card ${done ? 'is-done' : ''}`}
                data-testid={`dojo-lesson-${lesson.number}`}
              >
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                    <span className="uf-kw-tag is-trigger">{lesson.mechanicTag}</span>
                    {done && <span className="uf-kw-tag" style={{ background: '#15803d', color: '#dcfce7' }}>✓ DONE</span>}
                  </div>
                  <h2 style={{ margin: '8px 0 4px', fontFamily: 'var(--uf-font-display)', fontSize: 15 }}>
                    Lesson {lesson.number}: {lesson.title}
                  </h2>
                  <p style={{ margin: 0, fontSize: 12.5, color: '#cbd5e1', lineHeight: 1.45 }}>
                    {lesson.subtitle}
                  </p>
                </div>

                <button
                  className={`uf-btn ${done ? '' : 'uf-btn-primary'}`}
                  data-testid={`start-lesson-${lesson.number}`}
                  onClick={() => onStartLesson(lesson)}
                >
                  {done ? 'Replay Lesson' : 'Start Lesson →'}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
