import { useEffect } from "react";
import { Route, useHistory } from "react-router-dom";
import { toast } from "react-toastify";

/**
 * Dùng để kiểm tra quyền truy cập trang theo groupId
 * @param {*} path: đường dẫn route
 * @param {*} component: component được render nếu hợp lệ
 * @param {*} allowedGroups: danh sách groupId được phép truy cập
 */
const PrivateRoutes = ({ path, component: Component, allowedGroups }) => {
    const history = useHistory();

    useEffect(() => {
        const session = sessionStorage.getItem("account");

        if (!session) {
            toast.error("Bạn chưa đăng nhập!");
            history.push("/");
            return;
        }

        const parsedSession = JSON.parse(session);
        const userGroup = parsedSession?.user.groupId;
        const loggedInUserId = parsedSession?.user.id;

        const urlUserId = parseInt(window.location.pathname.split('/').pop());

        if (!allowedGroups.includes(userGroup)) {
            toast.error("Bạn không có quyền truy cập trang này!");
            history.push("/");
            return;
        }

        // Nếu đang truy cập trang có :id trong URL (như /profile/:id)
        // Và không phải admin (groupId !== 1), thì không được truy cập nếu không phải chính mình
        if (path.includes("/:id") && userGroup !== 1 && loggedInUserId !== urlUserId) {
            toast.error("Bạn không được phép xem thông tin người khác!");
            history.push("/");
        }
    }, [history, allowedGroups, path]);

    return <Route path={path} component={Component} />;
};

export default PrivateRoutes;
