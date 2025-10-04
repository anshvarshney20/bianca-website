import axios from "axios";
import Swal from "sweetalert2";
import { getDeviceId } from "./deviceId";

const BASE_URL = `${process.env.REACT_APP_API_URL}`;

export async function callMiddleWare({
    method,
    endpoint,
    id = "",
    data = null,
    params = null,
}) {
    const token_user = localStorage.getItem("bianca_web_token");
    const deviceId = getDeviceId(); // ✅ fetch deviceId
    // console.log(deviceId)
    const url = id ? `${BASE_URL}/${endpoint}/${id}` : `${BASE_URL}/${endpoint}`;

    return axios({
        method,
        url,
        data,
        params,
        headers: {
            ...(token_user ? { "x-auth-token-user": token_user } : {}),
            "x-auth-user-type": "User",
            "x-user-deviceId": deviceId,
            // "x-auth-language": "English",
        },
    })
        .then((response) => {
            return response.data;
        })
        .catch((error) => {
            if (error?.response?.status === 401 || error?.response?.status === 403) { // ✅ fixed check
                // localStorage.removeItem("bianca_web_token");

                Swal.fire({
                    theme: "dark",
                    toast: true,
                    icon: "error",
                    position: "top-end",
                    title: error?.response?.data?.message || "Unauthorized. Please login again.",
                    showConfirmButton: false,
                    timerProgressBar: true,
                    timer: 3000,
                });

                // window.location.href = "/"; 
                return;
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
