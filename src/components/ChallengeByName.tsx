import { Navigate, useLocation, useParams } from "react-router-dom";
import { getChallengeWithName } from "../staticData/challenges";

export const ChallengeByName = () => {
  const { challengeName } = useParams();
  const location = useLocation();
  const challenge = getChallengeWithName(challengeName!);

  return <Navigate to={`/desafio/${challenge.id}${location.search}`} replace />;
};

