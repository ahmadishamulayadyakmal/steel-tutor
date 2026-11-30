import { TOPICS, type Topic } from "../lib/topics";

interface TopicPathNavProps {
  activeTopicId: string;
  visitedIds: string[];
  completedLabIds: string[];
  masteredIds: string[];
  onSelectTopic: (topic: Topic) => void;
}

const STAGES: Array<{ title: string; ids: string[] }> = [
  { title: "1. Ironmaking", ids: ["sintering", "pelletizing", "coke-making", "blast-furnace", "dri"] },
  { title: "2. Steelmaking", ids: ["bof", "eaf", "continuous-casting"] },
  { title: "3. Structure & Heat", ids: ["fe-c-diagram", "quench-temper"] },
  { title: "4. Performance", ids: ["corrosion", "fatigue"] },
];

export function TopicPathNav({
  activeTopicId,
  visitedIds,
  completedLabIds,
  masteredIds,
  onSelectTopic,
}: TopicPathNavProps) {
  const byId = new Map(TOPICS.map((t) => [t.id, t]));

  return (
    <nav className="pathway-card" aria-label="Metallurgy learning pathway">
      <div className="pathway-header">
        <span className="pathway-title">Metallurgy Learning Pathway</span>
        <div className="pathway-legend">
          <span>✓ Visited</span>
          <span>⚡ Lab Solved</span>
          <span>★ Quiz Mastered</span>
        </div>
      </div>

      <div className="pathway-stages">
        {STAGES.map((stage) => (
          <div key={stage.title} className="stage-col">
            <div className="stage-label">
              <span>{stage.title}</span>
              <span>{stage.ids.length}</span>
            </div>
            {stage.ids.map((id) => {
              const t = byId.get(id);
              if (!t) return null;
              const isActive = t.id === activeTopicId;
              const isVisited = visitedIds.includes(t.id);
              const isLabDone = completedLabIds.includes(t.id);
              const isMastered = masteredIds.includes(t.id);

              return (
                <button
                  key={t.id}
                  type="button"
                  className={`topic-node ${isActive ? "active" : ""}`}
                  onClick={() => onSelectTopic(t)}
                >
                  <span>{t.title}</span>
                  <span className="topic-node-badges">
                    {isLabDone && (
                      <span className="badge-dot badge-lab" title="Interactive lab solved">
                        ⚡
                      </span>
                    )}
                    {isMastered && (
                      <span className="badge-dot badge-mastered" title="Quiz mastered">
                        ★
                      </span>
                    )}
                    {isVisited && !isMastered && (
                      <span className="badge-dot badge-visited" title="Visited">
                        ✓
                      </span>
                    )}
                  </span>
                </button>
              );
            })}
          </div>
        ))}
      </div>
    </nav>
  );
}
