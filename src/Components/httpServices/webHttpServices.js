import axios from "axios";
import Swal from "sweetalert2";

const BASE_URL = `${process.env.REACT_APP_API_URL}`;


export async function callMiddleWare({
    method,
    endpoint,
    id = "",
    data = null,
    params = null,
}) {
    const token_user = localStorage.getItem("bianca_web_token");
    
    const url = id ? `${BASE_URL}/${endpoint}/${id}` : `${BASE_URL}/${endpoint}`;

    return axios({
        method,
        url,
        data,
        params,
        headers: {
            "x-auth-token-user": `${token_user}`,
            "x-auth-user-type": `User`,
            // "x-auth-language": `English`,
        },
    })
        .then((response) => {
            return response.data;
        })
        .catch((error) => {
            // Check for 401 Unauthorized
            if (error.response?.status === 401 && error.response?.status === 403) {
                // Logout logic
                localStorage.removeItem("bianca_web_token");
            
                Swal.fire({
                    theme: "dark",
                    toast: true,
                    icon: "error",
                    position: "top-end",
                    title: error?.response?.data?.message || "Something went wrong",
                    showConfirmButton: false,
                    timerProgressBar: true,
                    timer: 3000,
                });
                // Optionally redirect to login
                window.location.href = "/"; // Adjust your login route as needed
                return; // Optional: Stop further code
            }
            Swal.fire({
                toast: true,
                icon: "error",
                position: "top-end",
                title: error.response?.data?.message || "Something went wrong",
                showConfirmButton: false,
                timerProgressBar: true,
                timer: 3000,
            });
            throw error;
        });
}
