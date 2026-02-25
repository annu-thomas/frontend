import { Link } from 'react-router-dom';
import { ArrowRight, Leaf, ShieldCheck, BarChart3 } from 'lucide-react';

const Home = () => {
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Hero Section */}
      <div
        className="relative text-white min-h-[600px] flex items-center"
        style={{
          backgroundImage: `url(/src/assets/cardamom_plantation.jpg)`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundBlendMode: 'overlay',
        }}
      >
        <div className="absolute inset-0 bg-black bg-opacity-60"></div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 lg:py-32">
          <div className="text-center">
            <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight mb-6 animate-fade-in-up">
              <span className="text-white">Elettaria Cardamom Dryer</span>
            </h1>
            <p className="mt-4 text-xl text-gray-100 max-w-3xl mx-auto mb-10 shadow-black drop-shadow-md">
              Digitally monitor and manage your cardamom drying process with real-time tracking, accurate cost calculations, and secure transparency.
            </p>
            <div className="flex justify-center gap-4">
              <Link
                to="/login"
                className="bg-primary text-white px-8 py-3 rounded-full font-bold text-lg hover:bg-secondary transition shadow-lg flex items-center gap-2"
              >
                Get Started <ArrowRight size={20} />
              </Link>
              <Link
                to="/register"
                className="bg-white bg-opacity-20 backdrop-blur-sm border border-white text-white px-8 py-3 rounded-full font-bold text-lg hover:bg-white hover:text-primary transition shadow-lg"
              >
                Register Now
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900">Why Choose Us?</h2>
            <p className="mt-2 text-gray-600">Streamlining the process from farm to drying unit.</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <div className="bg-gray-50 p-8 rounded-2xl hover:shadow-xl transition duration-300 border border-gray-100">
              <div className="w-12 h-12 bg-emerald-100 rounded-lg flex items-center justify-center mb-4 text-emerald-600">
                <Leaf size={28} />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">Efficient Drying</h3>
              <p className="text-gray-600">
                Track weight changes and drying rates precisely. Automated calculations ensure zero errors.
              </p>
            </div>

            <div className="bg-gray-50 p-8 rounded-2xl hover:shadow-xl transition duration-300 border border-gray-100">
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mb-4 text-blue-600">
                <ShieldCheck size={28} />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">Secure & Transparent</h3>
              <p className="text-gray-600">
                Role-based access ensures data privacy. Customers see only their own data in real-time.
              </p>
            </div>

            <div className="bg-gray-50 p-8 rounded-2xl hover:shadow-xl transition duration-300 border border-gray-100">
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mb-4 text-purple-600">
                <BarChart3 size={28} />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">Business Insights</h3>
              <p className="text-gray-600">
                Admins get financial oversight and monthly profit summaries to manage the unit effectively.
              </p>
            </div>
          </div>
        </div>
      </div>


    </div>
  );
};

export default Home;
