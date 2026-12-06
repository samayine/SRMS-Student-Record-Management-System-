import PropTypes from "prop-types";

/**
 * Shared institutional information page used across Student, Parent, and Teacher portals.
 */
function SchoolAboutView({ showFooter = false }) {
  return (
    <div className="space-y-6 max-w-4xl">
      <div className="bg-white p-6 shadow-sm border border-gray-200 rounded-xl space-y-5">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">About SRMS Academy</h2>
          <p className="text-sm text-gray-500 mt-1">
            Mission, values, and administration contact details
          </p>
        </div>

        <section>
          <h3 className="text-lg font-semibold text-gray-900 mb-1">Our Mission</h3>
          <p className="text-sm text-gray-700 leading-relaxed">
            Our mission is to provide a comprehensive education that empowers
            students to achieve their full potential, fostering curiosity and
            strong critical thinking skills.
          </p>
        </section>

        <section>
          <h3 className="text-lg font-semibold text-gray-900 mb-1">Our Vision</h3>
          <p className="text-sm text-gray-700 leading-relaxed">
            We envision a learning community where every student has access to
            quality instruction, diverse academic opportunities, and a
            supportive environment that promotes lasting success.
          </p>
        </section>

        <section>
          <h3 className="text-lg font-semibold text-gray-900 mb-1">Our Values</h3>
          <ul className="list-disc list-inside text-sm text-gray-700 space-y-1">
            <li>
              <strong>Integrity:</strong> Upholding high standards of honesty
              and accountability.
            </li>
            <li>
              <strong>Respect:</strong> Fostering an inclusive environment that
              values every learner.
            </li>
            <li>
              <strong>Excellence:</strong> Striving for continuous academic and
              personal growth.
            </li>
            <li>
              <strong>Collaboration:</strong> Partnering closely with educators,
              students, and families.
            </li>
          </ul>
        </section>

        <section className="pt-2 border-t border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 mb-1">
            Administration Office
          </h3>
          <p className="text-sm text-gray-700">
            Email:{" "}
            <span className="font-semibold text-gray-900">
              admissions@srms-academy.edu
            </span>
          </p>
          <p className="text-sm text-gray-700">
            Phone:{" "}
            <span className="font-semibold text-gray-900">
              +251 11 555 0140
            </span>
          </p>
        </section>
      </div>

      {showFooter && (
        <footer className="bg-gray-800 text-gray-200 rounded-xl px-6 py-4 flex flex-wrap items-center justify-between gap-2 text-sm">
          <span>© {new Date().getFullYear()} SRMS Academy. All rights reserved.</span>
          <span className="text-gray-400">Student Record Management System</span>
        </footer>
      )}
    </div>
  );
}

SchoolAboutView.propTypes = {
  showFooter: PropTypes.bool,
};

export default SchoolAboutView;
