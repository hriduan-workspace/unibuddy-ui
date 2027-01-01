// UniBuddy access model: files own-university only; community scope by profile+content.
(function(global){
 const SCOPES=['university','nationwide','worldwide'];
 const UNIVERSITY_ONLY=new Set(['course-file','class-notice','assignment','exam-info','section-batch','personal-data','grades','file-attachment']);
 const WIDE_OK={student:new Set(['general-discussion','career','open-event','study-tips']),alumni:new Set(['general-discussion','career','mentoring','open-event']),faculty:new Set(['general-discussion','research','conference','open-event']),creator:new Set(['general-discussion','educational-public','career','open-event']),official:new Set(['official-announcement','open-event','general-discussion'])};
 function canAccessFile(user,file){return !!(user&&file&&user.universityId&&user.universityId===file.universityId);}
 function allowedScopes(profileType,contentType){
   if(UNIVERSITY_ONLY.has(contentType))return['university'];
   const ok=WIDE_OK[profileType];
   return ok&&ok.has(contentType)?SCOPES.slice():['university'];
 }
 function canPost(profileType,contentType,scope){return allowedScopes(profileType,contentType).includes(scope||'university');}
 function buddyCitationAllowed(user,doc){return canAccessFile(user,doc)&&doc.approved===true&&doc.rightsCleared===true;}
 const api={SCOPES,canAccessFile,allowedScopes,canPost,buddyCitationAllowed,defaultScope:'university'};
 if(typeof module!=='undefined')module.exports=api; global.UniBuddyAccess=api;
})(typeof window!=='undefined'?window:globalThis);
