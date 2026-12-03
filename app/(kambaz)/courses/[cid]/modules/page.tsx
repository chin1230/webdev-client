"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import * as client from "../../client";
import { useModulesStore, type CourseModule } from "../../../store/modulesStore";
import { useAccountContext } from "../../../account/AccountContext";
import ModulesControls from "./ModulesControls";
import Module from "./Module";

export default function Modules() {
  const { cid } = useParams<{ cid: string }>();

  const { currentUser } = useAccountContext();
  const editable = currentUser?.role === "FACULTY";
  const modules = useModulesStore((state) => state.modules);
  const setModules = useModulesStore((state) => state.setModules);
  const addModule = useModulesStore((state) => state.addModule);
  const deleteModule = useModulesStore((state) => state.deleteModule);
  const updateModule = useModulesStore((state) => state.updateModule);

  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    let active = true;

    setModules([]);

    const load = async () => {
      try {
        const serverModules = await client.findModulesForCourse(cid);

        if (active) {
          setModules(serverModules);
          setErrorMessage("");
        }
      } catch {
        if (active) {
          setModules([]);
          setErrorMessage("Unable to load modules. Please try again.");
        }
      }
    };

    void load();

    return () => {
      active = false;
    };
  }, [cid, setModules]);

  const onCreateModuleForCourse = async (name: string) => {
    const created = await client.createModuleForCourse(cid, {
      name,
    });

    addModule(created);
  };

  const onRemoveModule = async (moduleId: string) => {
    try {
      setErrorMessage("");

      await client.deleteModule(moduleId);

      deleteModule(moduleId);
    } catch {
      setErrorMessage("Unable to delete module. Please try again.");
    }
  };

  const onUpdateModule = async (module: CourseModule) => {
    try {
      setErrorMessage("");

      const status = await client.updateModule(module);
      if (status.matchedCount === 0) {
        setErrorMessage("Module not found. Refresh the page.");
        return;
      }
      updateModule({ ...module, editing: false });
    } catch {
      setErrorMessage("Unable to update module. Please try again.");
    }
  };

  return (
    <div>
      {editable && <ModulesControls onCreateModule={onCreateModuleForCourse} />}

      {errorMessage && (
        <p role="alert" className="mb-3 rounded bg-red-100 px-3 py-2 text-red-800">
          {errorMessage}
        </p>
      )}

      <ul id="wd-modules" className="m-0 list-none p-0">
        {modules.map((module) => (
          <Module
            key={module._id}
            module={module}
            editable={editable}
            onRemoveModule={onRemoveModule}
            onUpdateModule={onUpdateModule}
          />
        ))}
      </ul>
    </div>
  );
}