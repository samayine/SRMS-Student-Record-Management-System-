import PropTypes from "prop-types";

/**
 * Shared weekly performance summary tailored for Student or Parent readers.
 */
function PerformanceReportView({ audience = "student" }) {
  const isParent = audience === "parent";

  return (
    <div className="bg-white p-6 shadow-sm border border-gray-200 rounded-xl space-y-5 max-w-4xl">
      <div>
        <h2 className="text-xl font-semibold text-gray-900">
          {isParent
            ? "Your Child's Weekly Performance Report"
            : "Weekly Performance Report"}
        </h2>
        <p className="text-sm text-gray-500 mt-1">
          Comparison of recent classroom progress against the previous semester
        </p>
      </div>

      <section>
        <h3 className="text-base font-semibold text-gray-900 mb-1">
          Classroom Engagement
        </h3>
        <p className="text-sm text-gray-700 leading-relaxed">
          {isParent ? "Your child has" : "You have"} demonstrated steady
          engagement with active participation in class discussions and
          consistent attendance, reflecting a 15% improvement over last semester.
        </p>
      </section>

      <section>
        <h3 className="text-base font-semibold text-gray-900 mb-1">
          Test Scores
        </h3>
        <p className="text-sm text-gray-700 leading-relaxed">
          Recent quiz and test averages show a 10% improvement compared to last
          semester, with strong performance in Physics, Biology, and English.
        </p>
      </section>

      <section>
        <h3 className="text-base font-semibold text-gray-900 mb-1">
          Homework Completion
        </h3>
        <p className="text-sm text-gray-700 leading-relaxed">
          Homework submission rates improved by 20%, with assignments submitted
          on schedule and thorough written explanations.
        </p>
      </section>

      <section>
        <h3 className="text-base font-semibold text-gray-900 mb-1">
          Areas for Growth
        </h3>
        <p className="text-sm text-gray-700 leading-relaxed">
          Additional practice is recommended on chemical equation balancing and
          multi-step algebraic word problems ahead of midterm exams.
        </p>
      </section>

      <section>
        <h3 className="text-base font-semibold text-gray-900 mb-1">
          Goals for Next Week
        </h3>
        <p className="text-sm text-gray-700 leading-relaxed">
          Maintain strong classroom participation and complete guided review
          worksheets in Chemistry and Mathematics before next week&apos;s quiz.
        </p>
      </section>
    </div>
  );
}

PerformanceReportView.propTypes = {
  audience: PropTypes.oneOf(["student", "parent"]),
};

export default PerformanceReportView;
