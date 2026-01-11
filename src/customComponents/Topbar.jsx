import { Link } from "react-router-dom";
import './topbar.css';
import { axiosToken } from "@/lib/utils";


// eslint-disable-next-line no-unused-vars, react/prop-types
const Topbar = ({ setUser }) => {

    const user = JSON.parse(localStorage.getItem("userInfo"));
    const handleLogout = async (e) => {
        e.preventDefault();
        //console.log(user.accessToken)
        try {
            const res = await axiosToken.post("/auth/logout", { token: user.refreshToken }, {
                headers: { authorization: "Bearer " + user.accessToken },
            });
            //console.log("status 1", res.status)
            if (res.status === 200) {
                setUser(null);
                localStorage.setItem("userInfo", JSON.stringify(null));
                //console.log("status 2", res.status)
            }
        } catch (err) {
            console.log(err)
            err.response && console.log(err.response.data);
            if (err.response.status === 401) {
                setUser(null);
                localStorage.setItem("userInfo", JSON.stringify(null));
            }
            if (err.response.status === 403) {
                setUser(null);
                localStorage.setItem("userInfo", JSON.stringify(null));
            }
        }
    }

    return (
        <div className="topbar">
            <div className="topbarwrapper">
                <Link className="linkTopbar" to="/">
                    <div>
                        <img src="./ocean.png" alt="One stop esg logo" style={{ width: "35px", height: "35px", marginRight: "15px" }} />
                    </div>
                    <div className="topLeft">
                        <span className="logo">Admin Ocean Economics</span>
                    </div>
                </Link>
                <div className="topRight">
                    <div className="topbarIconContainer">

                    </div>
                    <div className="topbarIconContainer">

                    </div>
                    <div className="topbarIconContainer">

                    </div>
                    <img className="avatarImgTop" src="./admin.png" alt="Admin-imge" />
                    <div className="logout">
                        <button className="bg-neutral-500 hover:ease-in-out hover:duration-300 ease-in-out text-white font-semibold px-4 py-1 hover:bg-neutral-950 rounded-lg shadow-md  transition-colors duration-300"
                            onClick={handleLogout}

                        >Logout</button>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default Topbar;
