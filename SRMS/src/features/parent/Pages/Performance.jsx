function Performance() {
  return (
    <div className="bg-white p-6 shadow-md rounded-lg">
      <h1 className="text-xl font-semibold mb-4">
        Your <strong>Child&apos;s</strong> Weekly Performance Report
      </h1>
      <p className="mb-4">
        This week&apos;s performance compared to last semester&apos;s progress:
      </p>

      <h3 className="text-lg font-semibold">Classroom Engagement:</h3>
      <p className="text-gray-700 mb-4">
        Your child has shown steady engagement, with active participation in
        class discussions and consistent attendance. Participation is up 15%
        compared to last semester.
      </p>

      <h3 className="text-lg font-semibold">Test Scores:</h3>
      <p className="text-gray-700 mb-4">
        Recent quiz and test averages show a 10% improvement compared to last
        semester, with strong performance in Physics, Biology, and English.
      </p>

      <h3 className="text-lg font-semibold">Homework Completion:</h3>
      <p className="text-gray-700 mb-4">
        Homework submission rates have improved by 20%, with assignments
        submitted on time and with thorough written work.
      </p>

      <h3 className="text-lg font-semibold">Areas for Growth:</h3>
      <p className="text-gray-700 mb-4">
        Additional practice is recommended on chemical balancing and algebraic
        word problems to strengthen problem-solving speed before midterms.
      </p>

      <h3 className="text-lg font-semibold">Goals for Next Week:</h3>
      <p className="text-gray-700">
        Maintain strong classroom participation and review targeted practice
        sets in Chemistry and Mathematics ahead of next week&apos;s quiz.
      </p>
    </div>
  );
}

export default Performance;
