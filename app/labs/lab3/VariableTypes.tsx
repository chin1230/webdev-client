export default function VariableTypes() {
  // eslint-disable-next-line prefer-const
  let numberVariable = 123;
  // eslint-disable-next-line prefer-const
  let floatingPointNumber = 234.345;
  // eslint-disable-next-line prefer-const
  let stringVariable = "Hello World!";
  // eslint-disable-next-line prefer-const
  let booleanVariable = true;
  // eslint-disable-next-line prefer-const
  let isNumber = typeof numberVariable;
  // eslint-disable-next-line prefer-const
  let isString = typeof stringVariable;
  // eslint-disable-next-line prefer-const
  let isBoolean = typeof booleanVariable;
  // eslint-disable-next-line prefer-const
  let stringVariable2 = "Hello World 2!";
  // eslint-disable-next-line prefer-const
  let numberVariable2 = 11;
  // eslint-disable-next-line prefer-const
  let sampleCount = 42;
  // eslint-disable-next-line prefer-const
  let sampleLabel = "Lab 3";
  // eslint-disable-next-line prefer-const
  let sampleCountType = typeof sampleCount;
  // eslint-disable-next-line prefer-const
  let sampleLabelType = typeof sampleLabel;
  return (
    <div id="wd-variable-types">
      <h4>Variables Types</h4>
      numberVariable = {numberVariable}
      <br />
      floatingPointNumber = {floatingPointNumber}
      <br />
      stringVariable = {stringVariable}
      <br />
      booleanVariable = {booleanVariable + ""}
      <br />
      isNumber = {isNumber}
      <br />
      isString = {isString}
      <br />
      isBoolean = {isBoolean}
      <br />
      stringVariable2 = {stringVariable2}
      <br />
      typeof stringVariable2 = {typeof stringVariable2}
      <br />
      numberVariable2 = {numberVariable2}
      <br />
      typeof numberVariable2 = {typeof numberVariable2}
      <br />
      sampleCount = {sampleCount}
      <br />
      sampleCountType = {sampleCountType}
      <br />
      sampleLabel = {sampleLabel}
      <br />
      sampleLabelType = {sampleLabelType}
      <hr />
    </div>
  );
}