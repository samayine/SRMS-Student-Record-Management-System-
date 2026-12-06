import Footer from "../Components/Footer";

function About() {
  return (
    <div>
      <div className="bg-white p-6 shadow-md rounded-lg">
        <h1 className="text-3xl font-bold mb-4">About Us</h1>
        <div className="bg-gray-50 border border-gray-200 rounded-lg p-6 max-w-4xl w-full">
          <h2 className="text-2xl font-semibold mb-2">Our Mission</h2>
          <p className="mb-4 text-gray-700">
            Our mission is to provide a comprehensive education that empowers
            students to achieve their full potential, fostering a love for
            learning and critical thinking skills.
          </p>

          <h2 className="text-2xl font-semibold mb-2">Our Vision</h2>
          <p className="mb-4 text-gray-700">
            We envision a community where every student has access to quality
            education, diverse opportunities, and a supportive environment
            that promotes growth and success.
          </p>

          <h2 className="text-2xl font-semibold mb-2">Our Values</h2>
          <ul className="list-disc list-inside mb-4 text-gray-700 space-y-1">
            <li>
              Integrity: We uphold the highest standards of honesty and
              ethical behavior.
            </li>
            <li>
              Respect: We foster an inclusive environment that respects
              diversity and individuality.
            </li>
            <li>
              Excellence: We strive for excellence in education and encourage
              continuous improvement.
            </li>
            <li>
              Collaboration: We believe in teamwork and partnerships with
              parents, students, and the community.
            </li>
          </ul>

          <h2 className="text-2xl font-semibold mb-2">Our Team</h2>
          <p className="mb-4 text-gray-700">
            Our dedicated team of educators and staff work tirelessly to
            create a nurturing and inspiring environment for our students.
            Together, we aim to foster a culture of learning, creativity, and
            achievement.
          </p>

          <h2 className="text-2xl font-semibold mb-2">Get In Touch</h2>
          <p className="text-gray-700 mb-2">
            For academic or parent-portal inquiries, contact the SRMS
            Administration Office:
          </p>
          <p className="font-semibold text-gray-800">Email: admissions@srms-academy.edu</p>
          <p className="font-semibold text-gray-800">Phone: +251 11 555 0140</p>
        </div>
      </div>
      <Footer />
    </div>
  );
}

export default About;
