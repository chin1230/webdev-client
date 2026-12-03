import { useState } from "react";
import { useModulesStore, type CourseModule } from "../../../store/modulesStore";
import ModuleControlButtons from "./ModuleControlButtons";
import Lesson from "./Lesson";

type ModuleProps = {
  module: CourseModule;
  editable?: boolean;
  onRemoveModule: (moduleId: string) => Promise<void>;
  onUpdateModule: (module: CourseModule) => Promise<void>;
};

export default function Module({
  module,
  editable = true,
  onRemoveModule,
  onUpdateModule,
}: ModuleProps) {
  const updateModule = useModulesStore((state) => state.updateModule);
  const [saving, setSaving] = useState(false);

  const saveModule = async () => {
    if (saving) {
      return;
    }

    setSaving(true);

    try {
      await onUpdateModule(module);
    } finally {
      setSaving(false);
    }
  };

  return (
    <li className="wd-module mb-5 overflow-hidden rounded-none border border-neutral-400 p-0 text-xl">
      <div className="wd-title flex items-center justify-between bg-neutral-200 p-3 ps-2">
        {editable && module.editing ? (
          <input
            autoFocus
            aria-label="Module name"
            className="w-1/2 rounded border border-neutral-300 px-2 py-1 text-base"
            value={module.name}
            disabled={saving}
            onChange={(e) =>
              updateModule({
                ...module,
                name: e.target.value,
              })
            }
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.nativeEvent.isComposing) {
                e.preventDefault();
                void saveModule();
              }
            }}
          />
        ) : (
          <span>{module.name}</span>
        )}

        {editable && (
          <ModuleControlButtons moduleId={module._id} onRemoveModule={onRemoveModule} />
        )}
      </div>

      <ul className="wd-lessons m-0 list-none p-0">
        {module.lessons?.map((lesson) => (
          <Lesson key={lesson._id} title={lesson.name} />
        ))}
      </ul>
    </li>
  );
}
