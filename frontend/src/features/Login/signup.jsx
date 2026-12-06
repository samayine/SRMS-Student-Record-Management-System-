import { useState } from 'react';
import { FaEye, FaEyeSlash } from 'react-icons/fa';
import backgroundImage from '../../assets/student.png';
import { Link, useNavigate } from 'react-router-dom';
import { ROLE_HOME_PATHS, useAuth } from '../../context/authHelpers';

const INITIAL_FORM = {
  fullName: '',
  email: '',
  password: '',
  confirmPassword: '',
  studentFirstName: '',
  studentMiddleName: '',
  studentGrandfatherName: '',
  studentId: '',
};

const FIELDS = [
  { label: 'Full Name', name: 'fullName', required: true },
  { label: 'Email', name: 'email', type: 'email', required: true },
  { label: 'New Password', name: 'password', isPassword: true, required: true },
  { label: 'Confirm Password', name: 'confirmPassword', isConfirm: true, required: true },
  { label: 'Student First Name', name: 'studentFirstName', required: true },
  { label: 'Student Middle Name', name: 'studentMiddleName', required: false },
  { label: 'Student Grandfather Name', name: 'studentGrandfatherName', required: false },
  { label: 'Student ID', name: 'studentId', required: true },
];

function SignUpPage() {
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();
  const { registerParent } = useAuth();

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setError('');
    setSubmitting(true);
    try {
      const user = await registerParent(formData);
      navigate(ROLE_HOME_PATHS[user.role] || '/parent');
    } catch (err) {
      setError(err.message || 'Unable to register parent account.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex justify-center items-center bg-gray-100 p-4">
      <form
        onSubmit={handleSubmit}
        className="flex flex-col md:flex-row bg-white rounded-2xl shadow-lg overflow-hidden w-full max-w-4xl"
      >
        {/* Left side with image and slogan */}
        <div
          className="md:w-5/12 min-h-[180px] relative bg-cover bg-center"
          style={{ backgroundImage: `url(${backgroundImage})` }}
        >
          <div className="absolute inset-0 flex flex-col justify-center items-center text-center text-white p-6 bg-black/55">
            <h1 className="text-2xl md:text-3xl font-bold">
              Student Record Management System
            </h1>
            <p className="text-base md:text-lg italic mt-2">
              It&apos;s never too late to study
            </p>
          </div>
        </div>

        {/* Right side with sign-up form */}
        <div className="md:w-7/12 p-8 flex flex-col justify-center bg-[#E6F0F3]">
          <div className="text-center mb-6">
            <h2 className="text-2xl font-semibold text-custom-blue">
              Parent Sign Up
            </h2>
            <p className="text-sm text-custom-blue/80">
              Register to follow your child&apos;s academic progress
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {FIELDS.map(({ label, name, type = 'text', isPassword, isConfirm, required }) => {
              const inputType = isPassword
                ? showPassword
                  ? 'text'
                  : 'password'
                : isConfirm
                ? showConfirmPassword
                  ? 'text'
                  : 'password'
                : type;

              return (
                <div key={name} className="relative">
                  <label
                    htmlFor={`signup-${name}`}
                    className="block text-xs font-medium text-custom-blue mb-1"
                  >
                    {label}
                  </label>
                  <div className="relative">
                    <input
                      id={`signup-${name}`}
                      type={inputType}
                      name={name}
                      value={formData[name]}
                      onChange={handleInputChange}
                      required={required}
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 bg-white text-custom-blue focus:border-blue-500 focus:outline-none"
                    />
                    {(isPassword || isConfirm) && (
                      <button
                        type="button"
                        aria-label="Toggle password visibility"
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500"
                        onClick={() =>
                          isPassword
                            ? setShowPassword((prev) => !prev)
                            : setShowConfirmPassword((prev) => !prev)
                        }
                      >
                        {(isPassword ? showPassword : showConfirmPassword) ? (
                          <FaEyeSlash />
                        ) : (
                          <FaEye />
                        )}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {error && <p className="text-red-600 text-sm mt-3">{error}</p>}

          <button
            type="submit"
            disabled={submitting}
            className="bg-custom-blue text-white rounded-full py-2.5 mt-5 font-semibold hover:bg-blue-900 transition duration-200 disabled:opacity-60"
          >
            {submitting ? 'Creating Account...' : 'Sign Up'}
          </button>

          <div className="text-center mt-3">
            <p className="text-sm text-custom-blue">
              Already have an account?{' '}
              <Link to="/" className="text-blue-600 hover:underline font-medium">
                Log In
              </Link>
            </p>
          </div>
        </div>
      </form>
    </div>
  );
}

export default SignUpPage;
