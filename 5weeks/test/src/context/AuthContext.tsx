import type { RequestSigninDto } from "../types/auth";
import { useLocalStorage } from "../hooks/useLocalStorage";
import { LOCAL_STORAGE_KEY } from "../constants/key";
import { postLogout, postSignin } from "../apis/auth";
import { useState, createContext, useContext } from "react";
import type { PropsWithChildren } from "react";

//전역적으로 공유할 데이터와 함수를 정의
interface AuthContextType {
  accessToken: string | null;
  refreshToken: string | null;
  login: (signData: RequestSigninDto) => Promise<void>;
  logout: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextType | null>(null);

//이 부분은 브라우저의 localStorage에서 토큰을 읽고/저장하고/삭제할 수 있는 함수 세트를 가져옴
//useLocalStorage()라는 커스텀 훅을 이용해서

// accessToken용 함수 세트, refreshToken용 함수 세트를 각각 만들어두는 단계
//->로그인 성공 시에는 setAccessTokenInStorage()로 저장하고,
// 로그아웃 시에는 removeAccessTokenFromStorage()로 삭제하는 식으로 사용하게 됩니다.
export const AuthProvider = ({ children }: PropsWithChildren) => {
  const {
    getItem: getAccessTokenFromStorage, // 저장된 값 자져오기
    setItem: setAccessTokenInStorage, //저장 하기
    removeItem: removeAccessTokenFromStorage, //삭제하기
  } = useLocalStorage(LOCAL_STORAGE_KEY.accessToken);

  const {
    getItem: getRefreshTokenFromStorage,
    setItem: setRefreshTokenInStorage,
    removeItem: removeRefreshTokenFromStorage,
  } = useLocalStorage(LOCAL_STORAGE_KEY.refreshToken);

  //===================================

  // 중요!) lazy initialization: 함수로 감싸서 첫 마운트 1회만 실행
  //AuthProvider 컴포넌트의 핵심 상태(state)를 초기화하는 부분이야.
  const [accessToken, setAccessToken] = useState<string | null>(() =>
    getAccessTokenFromStorage()
  );
  const [refreshToken, setRefreshToken] = useState<string | null>(() =>
    getRefreshTokenFromStorage()
  );

  //=============로그인함수=======
  //postSignin()으로 서버에 로그인 요청을 보내는 겁니다
  const login = async (signData: RequestSigninDto) => {
    try {
      const { data } = await postSignin(signData);
      if (data) {
        //서버가 응답을 주면, 거기서 accessToken과 refreshToken을 꺼냄
        const newAccessToken: string = data.accessToken;
        const newRefreshToken: string = data.refreshToken;
        //localStorage에는 장기 보관용으로, state에는 즉시 반영용으로 토큰을 저장
        setAccessTokenInStorage(newAccessToken);
        setRefreshTokenInStorage(newRefreshToken);

        setAccessToken(newAccessToken);
        setRefreshToken(newRefreshToken);
        //  성공 시: 알림창 + 마이페이지 이동

        // 실패 시: catch문에서 “로그인 실패” 알림
        //그 창 뜨는거 위에
        alert("로그인 성공");
        window.location.href = "/my";
      }
      //로그인 실패나면 어떻게 처리 할건가
    } catch (error) {
      console.error("로그인 오류", error); // TODO: toast로 교체
      alert("로그인 실패");
    }
  };
  //===로그아웃 함수===

  const logout = async () => {
    try {
      //postLogout()은 백엔드 서버에 로그아웃 요청을 보내는 함수
      await postLogout();
      // API가 성공했을 때만 성공 메시지를 보여줍니다.(네모 팝업창)
      alert("로그아웃 성공");
    } catch (error) {
      // "서버 로그아웃 요청이 실패했을 때, 즉시 실행되는 구간
      console.error(
        "로그아웃 API 오류 발생. (프론트엔드 상태는 초기화됨)",
        error
      );
      //사용자 안내무구
      alert("로그아웃 처리 중 오류 발생 (하지만 안전하게 토큰은 삭제됩니다)"); // 사용자에게 오류 발생 사실을 알립니다.
    } finally {
      // 이 부분은 로그아웃의 마무리 단계로,
      //localStorage에 저장된 토큰을 지우고,
      //react state도 초기화한 뒤,
      // 로그인 페이지로 이동시키는 역할을 합니다.”.

      removeAccessTokenFromStorage();
      removeRefreshTokenFromStorage();
      setAccessToken(null);
      setRefreshToken(null); // 로그아웃 후 로그인 페이지로 이동합니다.
      window.location.href = "/login";
    }
  };

  //=================================
  return (
    //React의 Context API 란? “하위 컴포넌트 전부가 쓸 수 있는 데이터 저장소” 역할을 하는 상위 컴포넌트야.
    //  전역으로 쓸 수 있는 값 목록: value={{ accessToken, refreshToken, login, logout }}

    // 이건 “공유할 데이터”를 지정하는 부분이야.

    // 여기 들어간 값들은 Provider가 감싼 모든 컴포넌트에서 접근 가능해.

    <AuthContext.Provider value={{ accessToken, refreshToken, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};
//custorm hook:AuthContext 안의 로그인 정보와 함수를
// 안전하게 꺼내 쓸 수 있도록 도와주는 커스텀 훅
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error(
      "AuthContext를 찾을 수 없습니다. AuthProvider로 감싸주세요."
    );
  }
  return context;
};

//use Auth 설명
// useContext는 React가 제공하는 기본 훅이에요.

// 역할: AuthContext 안에 저장된 “전역 값(value)”을 꺼내오는 것.
// 즉, AuthProvider가 <AuthContext.Provider value={...}>로 제공한 값을 읽어요.

// 예를 들어 AuthProvider에서 이런 식으로 값을 줬다면 👇

// <AuthContext.Provider value={{ accessToken, refreshToken, login, logout }}>

// → context 변수에는 아래 같은 객체가 들어오게 돼요.

// {
//   accessToken: string | null;
//   refreshToken: string | null;
//   login: (data) => Promise<void>;
//   logout: () => Promise<void>;
// }
