export default function TemplateLiterals() {
  const five = 2 + 3;
  const result1 = "2 + 3 = " + five;
  const result2 = `2 + 3 = ${2 + 3}`;
  const username = "alice";
  const greeting1 = `Welcome home ${username}`;
  const loggedIn = false;
  const greeting2 = `Logged in: ${loggedIn ? "Yes" : "No"}`;
  const Name = "Bingqiao Qian";
  const Age = 22;
  const className = "CSCI 4550";
  const greeting3 = `My name is ${Name}, I am ${Age} years old, and I am taking ${className}. I am ${Age >= 18 ? "an adult" : "a minor"}.`;
  const published = true;
const courseStatus = `RS101 published: ${published ? "Yes" : "No"}`;
  return (
    <div id="wd-template-literals">
      <h4>Template Literals</h4>
      result1 = {result1}
      <br />
      result2 = {result2}
      <br />
      greeting1 = {greeting1}
      <br />
      greeting2 = {greeting2}
      <br />
      greeting3 = {greeting3}
      <br />
      courseStatus = {courseStatus}
      <hr />
    </div>
  );
}