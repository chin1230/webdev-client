export default function PassingFunctions({
  message,
  theFunction,
  sayMyName,        
  theOtherFunction,
}: {
  message: string;
  theFunction: (message: string) => void;
  sayMyName: () => void;        // On your own：函数不需要参数
  theOtherFunction: () => void; // With AI：函数不需要参数
}) {
  return (
    <div id="wd-passing-functions">
      <h2>Passing Functions</h2>

      <button
        type="button"
        id="wd-pass-functions-click"
        onClick={() => theFunction(`From parent: ${message}`)}
        className="rounded bg-green-600 px-3 py-1.5 text-sm font-medium text-white"
      >
        Invoke the Function
      </button>

      <button
        type="button"
        id="wd-pass-functions-name-click"
        onClick={sayMyName}
        className="ms-2 rounded bg-green-600 px-3 py-1.5 text-sm font-medium text-white"
      >
        Show My Name
      </button>

      <button
        type="button"
        id="wd-pass-functions-other-click"
        onClick={theOtherFunction}
        className="ms-2 rounded bg-blue-600 px-3 py-1.5 text-sm font-medium text-white"
      >
        Invoke Other Function
      </button>

      <hr />
    </div>
  );
}