import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { authAPI } from "@/lib/api";

const Profile = () => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    const user = localStorage.getItem("user");
    if (user) {
      const userObj = JSON.parse(user);
      setName(userObj.name || "");
      setEmail(userObj.email || "");
      setRole(userObj.role || "");
    }
  }, []);

  const handleSave = async () => {
    try {
      // Call backend API to update profile info
      const response = await authAPI.updateProfile({ name, password });
      if (response.data.success) {
        setMessage("Profile updated successfully.");
        // Optionally update local storage user data
        const updatedUser = JSON.parse(localStorage.getItem("user") || "{}");
        updatedUser.name = name;
        localStorage.setItem("user", JSON.stringify(updatedUser));
      } else {
        setMessage("Failed to update profile.");
      }
    } catch (error) {
      setMessage("An error occurred while updating profile.");
    }
  };

  return (
    <div className="max-w-md mx-auto p-8">
      <h1 className="text-2xl font-bold mb-6">Profile</h1>
      <div className="space-y-4">
        <div>
          <label className="block mb-1 font-semibold">Name</label>
          <Input value={name} onChange={(e) => setName(e.target.value)} />
        </div>
        <div>
          <label className="block mb-1 font-semibold">Email</label>
          <Input value={email} readOnly />
        </div>
        <div>
          <label className="block mb-1 font-semibold">Role</label>
          <Input value={role} readOnly />
        </div>
        <div>
          <label className="block mb-1 font-semibold">Password</label>
          <Input type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
        </div>
        <Button onClick={handleSave} className="w-full mt-4">Save</Button>
        {message && <p className="mt-4 text-center text-red-500">{message}</p>}
      </div>
    </div>
  );
};

export default Profile;
