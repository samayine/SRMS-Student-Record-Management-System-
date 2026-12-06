function About() {
  return (
    <div className="bg-white p-6 shadow-md rounded-lg max-w-4xl">
      <h1 className="text-3xl font-bold mb-4 text-custom-blue">About SRMS Academy</h1>
      <div className="space-y-4">
        <div>
          <h2 className="text-xl font-semibold mb-1">Our Mission</h2>
          <p className="text-gray-700">
            Our mission is to provide a comprehensive education that empowers
            students to achieve their full potential, fostering a love for
            learning and critical thinking skills.
          </p>
        </div>

        <div>
          <h2 className="text-xl font-semibold mb-1">Our Vision</h2>
          <p className="text-gray-700">
            We envision a community where every student has access to quality
            education, diverse opportunities, and a supportive environment that
            promotes growth and success.
          </p>
        </div>

        <div>
          <h2 className="text-xl font-semibold mb-1">Our Values</h2>
          <ul className="list-disc list-inside text-gray-700 space-y-1">
            <li>
              Integrity: Upholding high standards of honesty and ethical behavior.
            </li>
            <li>
              Respect: Fostering an inclusive environment that respects diversity.
            </li>
            <li>
              Excellence: Encouraging continuous improvement in academics and character.
            </li>
            <li>
              Collaboration: Building strong partnerships among parents, teachers, and students.
            </li>
          </ul>
        </div>

        <div>
          <h2 className="text-xl font-semibold mb-1">Get In Touch</h2>
          <p className="text-gray-700">
            Questions about student records or academic calendars? Reach our administrative office:
          </p>
          <p className="font-semibold text-gray-800 mt-1">Email: registrar@srms-academy.edu</p>
          <p className="font-semibold text-gray-800">Phone: +251 11 000 0000</p>
        </div>
      </div>
    </div>
  );
}

export default About;
