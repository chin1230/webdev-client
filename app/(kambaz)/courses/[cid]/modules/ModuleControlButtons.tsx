import { FaPencilAlt, FaTrash } from "react-icons/fa";
import { BsPlus } from "react-icons/bs";
import { IoEllipsisVertical } from "react-icons/io5";
import { useModulesStore } from "../../../store/modulesStore";
import GreenCheckmark from "./GreenCheckmark";

type ModuleControlButtonsProps = {
  moduleId: string;
  onRemoveModule: (moduleId: string) => Promise<void>;
};

export default function ModuleControlButtons({
  moduleId,
  onRemoveModule,
}: ModuleControlButtonsProps) {
  const editModule = useModulesStore((state) => state.editModule);

  return (
    <div className="flex items-center gap-2">
      <button
        type="button"
        title="Edit module"
        aria-label="Edit module"
        className="cursor-pointer border-0 bg-transparent p-0 text-blue-600"
        onClick={() => editModule(moduleId)}
      >
        <FaPencilAlt />
      </button>

      <button
        type="button"
        title="Delete module"
        aria-label="Delete module"
        className="cursor-pointer border-0 bg-transparent p-0 text-red-600"
        onClick={() => onRemoveModule(moduleId)}
      >
        <FaTrash />
      </button>

      <GreenCheckmark />
      <BsPlus className="text-3xl" />
      <IoEllipsisVertical className="text-xl" />
    </div>
  );
}