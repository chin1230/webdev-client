export default function VariablesAndConstants() {
  // eslint-disable-next-line no-var
  var functionScoped = 2;
  // eslint-disable-next-line prefer-const
  let blockScoped = 5;
  // eslint-disable-next-line prefer-const
  let blockScoped2 = 10;
  const constant1 = functionScoped - blockScoped;
  const constant2 = "Hello, world!";
  const sampleSum = functionScoped + blockScoped;
  return (
    <div id="wd-variables-and-constants">
      <h4>Variables and Constants</h4>
      functionScoped = {functionScoped}
      <br />
      blockScoped = {blockScoped}
      <br />
      constant1 = {constant1}
      <br />
      blockScoped2 = {blockScoped2}
      <br />
      constant2 = {constant2}
      <br />
      sampleSum = {sampleSum}
      <hr />
    </div>
  );
}