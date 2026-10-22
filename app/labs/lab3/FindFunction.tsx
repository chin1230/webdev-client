export default function FindFunction() {
    // eslint-disable-next-line prefer-const
  let numberArray1 = [1, 2, 3, 4, 5];
  // eslint-disable-next-line prefer-const
  let stringArray1 = ["string1", "string2", "string3"];
  const four = numberArray1.find((a) => a === 4);
  const string3 = stringArray1.find((a) => a === "string3");
  const nine = numberArray1.find((a) => a === 9);
  const two = numberArray1.find((a) => a === 2);
  return (
    <div id="wd-find-function">
      <h4>Find Function</h4>
      four = {four}
      <br />
      string3 = {string3}
      <br />
      nine = {nine}
      <br />
      two = {two}
      <hr />
    </div>
  );
}