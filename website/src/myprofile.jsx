
import { useState } from "react";
import "./myprofile.css";

function MyProfile() {
    const savedUser = JSON.parse(
        localStorage.getItem("civicUser") || "null"
    );

    const savedProfile = JSON.parse(
        localStorage.getItem("civicProfile") || "{}"
    );

    const [isEditing, setIsEditing] = useState(false);

    const [name, setName] = useState(
        savedProfile.name || savedUser?.name || ""
    );

    const [email] = useState(savedUser?.email || "");

    const [phone, setPhone] = useState(savedProfile.phone || "");
    const [city, setCity] = useState(savedProfile.city || "");
    const [address, setAddress] = useState(savedProfile.address || "");

    const handleSave = (e) => {
        e.preventDefault();

        // Update the registered user's name
        const updatedUser = {
            ...savedUser,
            name: name.trim(),
        };

        localStorage.setItem(
            "civicUser",
            JSON.stringify(updatedUser)
        );

        // Save additional profile information
        const updatedProfile = {
            name: name.trim(),
            phone: phone.trim(),
            city: city.trim(),
            address: address.trim(),
        };

        localStorage.setItem(
            "civicProfile",
            JSON.stringify(updatedProfile)
        );

        setIsEditing(false);
        alert("Profile updated successfully!");
    };

    const handleCancel = () => {
        setName(savedProfile.name || savedUser?.name || "");
        setPhone(savedProfile.phone || "");
        setCity(savedProfile.city || "");
        setAddress(savedProfile.address || "");
        setIsEditing(false);
    };

    return (
        <div className="profile-container">

            <h1>My Profile</h1>
            <p>Manage your personal information</p>

            {/* Profile Header */}
            <div className="profile-header">

                <div className="profile-avatar">
                    <span>{name ? name.charAt(0).toUpperCase() : "U"}</span>
                </div>

                <div className="profile-info">
                    <h2>{name || "User Name"}</h2>
                    <p>{email || "No email found"}</p>
                    <span className="user-status">Active User</span>
                </div>

                {!isEditing && (
                    <button
                        className="edit-profile-btn"
                        onClick={() => setIsEditing(true)}
                    >
                        Edit Profile
                    </button>
                )}

            </div>

            {/* Personal Information */}
            <div className="personal-info-card">

                <h2>Personal Information</h2>

                {isEditing ? (

                    <form onSubmit={handleSave}>

                        <div className="info-grid">

                            <div className="info-item">
                                <label>Full Name</label>
                                <input
                                    type="text"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    placeholder="Enter your full name"
                                    required
                                />
                            </div>

                            <div className="info-item">
                                <label>Email Address</label>
                                <input
                                    type="email"
                                    value={email}
                                    readOnly
                                />
                            </div>

                            <div className="info-item">
                                <label>Phone Number</label>
                                <input
                                    type="tel"
                                    value={phone}
                                    onChange={(e) => setPhone(e.target.value)}
                                    placeholder="Enter phone number"
                                />
                            </div>

                            <div className="info-item">
                                <label>City</label>
                                <input
                                    type="text"
                                    value={city}
                                    onChange={(e) => setCity(e.target.value)}
                                    placeholder="Enter your city"
                                />
                            </div>

                            <div className="info-item">
                                <label>Address</label>
                                <input
                                    type="text"
                                    value={address}
                                    onChange={(e) => setAddress(e.target.value)}
                                    placeholder="Enter your address"
                                />
                            </div>

                        </div>

                        <div className="profile-actions">
                            <button type="submit" className="edit-profile-btn">
                                Save Changes
                            </button>

                            <button
                                type="button"
                                className="edit-profile-btn"
                                onClick={handleCancel}
                            >
                                Cancel
                            </button>
                        </div>

                    </form>

                ) : (

                    <div className="info-grid">

                        <div className="info-item">
                            <label>Full Name</label>
                            <p>{name || "Not added"}</p>
                        </div>

                        <div className="info-item">
                            <label>Email Address</label>
                            <p>{email || "Not available"}</p>
                        </div>

                        <div className="info-item">
                            <label>Phone Number</label>
                            <p>{phone || "Not added"}</p>
                        </div>

                        <div className="info-item">
                            <label>City</label>
                            <p>{city || "Not added"}</p>
                        </div>

                        <div className="info-item">
                            <label>Address</label>
                            <p>{address || "Not added"}</p>
                        </div>

                    </div>

                )}

            </div>

        </div>
    );
}

export default MyProfile;
