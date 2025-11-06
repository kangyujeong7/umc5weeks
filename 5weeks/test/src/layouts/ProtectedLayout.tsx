// 토큰이 필요한 페이지는 볼수 있게하고 토큰이 없으면 로그인 페이지로 이동시켜 버린다.



//protectedlayout:로그인된 사용자만 특정 페이지를 볼 수 있게 하는 보호용 레이아웃
import { useAuth } from "../context/AuthContext";
import { Navigate, Outlet } from "react-router-dom";


const protectedLayout = () => {
  //AuthContext에서 만든 useAuth() 훅을 통해 현재 로그인 상태(accessToken 등) 를 가져오는 역할이야.
// 즉, “지금 로그인된 사용자인가를 판단하는 핵심 부분.
  const { accessToken } = useAuth(); 



  //  토큰이 없으면 로그인하지 않은 상태 → 로그인 페이지로 이동
  if (!accessToken) {
    return <Navigate to={"/login"} replace />;
    //replace - history애 남지 않는다.
  }
  return <Outlet />;
};

export default protectedLayout;
