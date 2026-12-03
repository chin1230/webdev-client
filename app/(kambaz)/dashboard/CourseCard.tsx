import Link from "next/link";
import Image from "next/image";
import type { Course } from "../store/coursesStore";

type CourseCardProps = {
  course: Course;
  editable?: boolean;
  onEdit: () => void;
  onDelete: () => void;
};

export default function CourseCard({
  course,
  editable = true,
  onEdit,
  onDelete,
}: CourseCardProps) {
  const { _id, name, description, image } = course;

  return (
    <div className="wd-dashboard-course w-[300px] max-w-full overflow-hidden rounded-lg border border-neutral-200 bg-white shadow-sm">
      <Link
        href={`/courses/${_id}/home`}
        className="wd-dashboard-course-link block text-neutral-900 no-underline"
      >
        <Image
          src={image}
          width={300}
          height={160}
          alt={name}
          className="h-40 w-full object-cover"
        />

        <div className="p-4">
          <h5 className="wd-dashboard-course-title m-0 mb-2 truncate text-lg font-semibold whitespace-nowrap">
            {name}
          </h5>

          <p className="wd-dashboard-course-description m-0 mb-3 h-[100px] overflow-hidden text-sm text-neutral-600">
            {description}
          </p>

          <span className="inline-flex rounded bg-blue-600 px-3 py-1.5 text-sm font-medium text-white">
            Go
          </span>
        </div>
      </Link>

      {editable && (
        <div className="flex gap-2 px-4 pb-4">
          <button
            type="button"
            id="wd-edit-course-click"
            onClick={onEdit}
            className="rounded bg-yellow-400 px-3 py-1.5 text-sm font-medium"
          >
            Edit
          </button>

          <button
            type="button"
            id="wd-delete-course-click"
            onClick={onDelete}
            className="rounded bg-red-600 px-3 py-1.5 text-sm font-medium text-white"
          >
            Delete
          </button>
        </div>
      )}
    </div>
  );
}
