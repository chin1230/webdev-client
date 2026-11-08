"use client";

import { useParams } from "next/navigation";
import { useModulesStore } from "../../../store/modulesStore";
import ModulesControls from "./ModulesControls";
import Module from "./Module";

export default function Modules() {
  const { cid } = useParams<{ cid: string }>();
  const modules = useModulesStore((state) => state.modules);
  const courseModules = modules.filter((module) => module.course === cid);

  return (
    <div>
      <ModulesControls />

      <ul id="wd-modules" className="m-0 list-none p-0">
        {courseModules.map((module) => (
          <Module key={module._id} module={module} />
        ))}
      </ul>
    </div>
  );
}