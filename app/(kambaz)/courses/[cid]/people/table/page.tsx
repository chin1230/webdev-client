import * as db from "../../../../database";
import PeopleTable from "../Table";

export default async function CoursePeoplePage({
  params,
}: {
  params: Promise<{ cid: string }>;
}) {
  const { cid } = await params;

  const enrolled = db.users.filter((user) =>
    db.enrollments.some(
      (enrollment) =>
        enrollment.user === user._id && enrollment.course === cid
    )
  );

  const rows = enrolled.map((user) => ({
    _id: user._id,
    username: user.username,
    firstName: user.firstName,
    lastName: user.lastName,
    loginId: user.loginId,
    section: user.section,
    role: user.role,
    lastActivity: user.lastActivity,
    totalActivity: user.totalActivity,
  }));

  return <PeopleTable users={rows} />;
}